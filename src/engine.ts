import { FallingWord, FloatingScore, GameState, Particle } from './types.ts';
import { pickWord, profileForWave } from './words.ts';

let _id = 1;
const nextId = () => _id++;

const HIGH_SCORE_KEY = 'typestorm:best:v1';

export function loadHighScore(): number {
  try {
    const v = localStorage.getItem(HIGH_SCORE_KEY);
    return v ? Number(v) || 0 : 0;
  } catch { return 0; }
}

export function saveHighScore(n: number): void {
  try { localStorage.setItem(HIGH_SCORE_KEY, String(Math.floor(n))); } catch { /* ignore */ }
}

export function freshGame(): GameState {
  return {
    phase: 'menu',
    hp: 5,
    maxHp: 5,
    score: 0,
    combo: 0,
    bestCombo: 0,
    wave: 1,
    startedAt: 0,
    charsTyped: 0,
    charsCorrect: 0,
    killCount: 0,
    shakeUntil: 0,
    slowUntil: 0,
    shieldUntil: 0,
    words: [],
    particles: [],
    floats: [],
    banners: [],
    highScore: loadHighScore(),
  };
}

export function startGame(prev: GameState): GameState {
  const now = performance.now();
  return {
    ...freshGame(),
    highScore: prev.highScore,
    phase: 'playing',
    startedAt: now,
    banners: [{ id: nextId(), text: 'WAVE 1', subtext: 'STORM INCOMING', bornAt: now }],
  };
}

// Decide which wave is active given seconds elapsed since game start.
function computeWave(elapsedSec: number): number {
  // Cumulative duration of waves: 30, 60, 90, ...
  // Wave 10 lasts forever per profile.
  const each = 30;
  const w = Math.floor(elapsedSec / each) + 1;
  return Math.max(1, Math.min(10, w));
}

// Spawn a fresh word with a random horizontal slot that doesn't overlap recent
// spawns. We aim for 6 lanes; each lane has a small jitter.
function spawnWord(state: GameState, now: number): FallingWord {
  const profile = profileForWave(state.wave);
  const text = pickWord(state.wave);
  const lanes = 6;
  // Avoid lanes already occupied near the top.
  const usedLanes = new Set<number>();
  for (const w of state.words) {
    if (w.y < 80) usedLanes.add(Math.floor(w.x * lanes));
  }
  const available: number[] = [];
  for (let i = 0; i < lanes; i++) if (!usedLanes.has(i)) available.push(i);
  const lane = available.length > 0
    ? available[Math.floor(Math.random() * available.length)]
    : Math.floor(Math.random() * lanes);
  const x = (lane + 0.15 + Math.random() * 0.7) / lanes;
  const speed = profile.fallSpeed * (0.85 + Math.random() * 0.3);
  // Hue shifts with wave for visual progression.
  const hue = (200 + state.wave * 22 + Math.random() * 30) % 360;
  return {
    id: nextId(),
    text,
    typed: 0,
    x,
    y: -20,
    speed,
    hue,
    spawnedAt: now,
  };
}

// Run one frame of physics + spawn logic. Pure-ish — returns a fresh state.
export function step(state: GameState, dtSec: number, arenaHeight: number, arenaWidth: number, now: number): GameState {
  if (state.phase !== 'playing') return state;
  let next = state;

  // Wave progression
  const elapsed = (now - state.startedAt) / 1000;
  const wave = computeWave(elapsed);
  if (wave !== state.wave) {
    next = {
      ...next,
      wave,
      banners: [...next.banners, {
        id: nextId(),
        text: `WAVE ${wave}`,
        subtext: wave >= 9 ? 'IMPENDING SINGULARITY' : wave >= 6 ? 'TYPING STORM' : 'INCOMING',
        bornAt: now,
      }],
    };
  }

  const slowFactor = now < next.slowUntil ? 0.4 : 1;

  // Move existing words. Words past arena bottom subtract HP.
  let hp = next.hp;
  let combo = next.combo;
  let bestCombo = next.bestCombo;
  let shieldUntil = next.shieldUntil;
  let shakeUntil = next.shakeUntil;
  const words: FallingWord[] = [];
  const particles: Particle[] = next.particles.slice();
  const floats: FloatingScore[] = next.floats.slice();
  for (const w of next.words) {
    const ny = w.y + w.speed * dtSec * slowFactor;
    if (ny >= arenaHeight - 24) {
      // Word reached the floor.
      if (now < shieldUntil) {
        shieldUntil = 0; // consume shield, no damage
        floats.push({ id: nextId(), x: w.x * arenaWidth, y: arenaHeight - 60, text: 'SHIELD!', hue: 195, bornAt: now });
        // small burst, blue
        for (let i = 0; i < 14; i++) {
          particles.push(makeParticle(w.x * arenaWidth, arenaHeight - 30, 200));
        }
      } else {
        hp -= 1;
        combo = 0;
        shakeUntil = now + 320;
        for (let i = 0; i < 18; i++) {
          particles.push(makeParticle(w.x * arenaWidth, arenaHeight - 20, 0));
        }
      }
      continue;
    }
    words.push({ ...w, y: ny });
  }

  // Spawn new words at the configured rate. We use a probability gate so the
  // density feels organic instead of metronomic.
  const profile = profileForWave(next.wave);
  const spawnP = dtSec / profile.spawnEverySec;
  if (Math.random() < spawnP) {
    words.push(spawnWord(next, now));
  }

  // Decay particles
  const livingParticles: Particle[] = [];
  for (const p of particles) {
    const nl = p.life - dtSec;
    if (nl <= 0) continue;
    livingParticles.push({
      ...p,
      life: nl,
      x: p.x + p.vx * dtSec,
      y: p.y + p.vy * dtSec,
      vy: p.vy + 380 * dtSec, // gravity
    });
  }

  // Decay floats (live for ~0.9s)
  const livingFloats = floats.filter(f => now - f.bornAt < 900);

  // Decay banners (1.6s lifetime — matches the CSS animation)
  const banners = next.banners.filter(b => now - b.bornAt < 1700);

  let phase = next.phase;
  let highScore = next.highScore;
  if (hp <= 0) {
    phase = 'over';
    if (next.score > highScore) {
      highScore = next.score;
      saveHighScore(highScore);
    }
  }

  return {
    ...next,
    phase,
    hp: Math.max(0, hp),
    combo,
    bestCombo: Math.max(bestCombo, combo),
    shakeUntil,
    shieldUntil,
    words,
    particles: livingParticles,
    floats: livingFloats,
    banners,
    highScore,
  };
}

function makeParticle(x: number, y: number, hue: number): Particle {
  const angle = Math.random() * Math.PI * 2;
  const v = 120 + Math.random() * 280;
  return {
    id: nextId(),
    x, y,
    vx: Math.cos(angle) * v,
    vy: Math.sin(angle) * v - 60,
    life: 0.6 + Math.random() * 0.4,
    hue,
    size: 3 + Math.random() * 4,
  };
}

// Handle a typed character. Returns updated state, plus a hint of what happened.
export function applyKey(state: GameState, ch: string, arenaWidth: number): GameState {
  if (state.phase !== 'playing') return state;
  if (ch.length !== 1) return state;
  const lower = ch.toLowerCase();
  if (!/^[a-z']$/.test(lower)) return state;

  const charsTyped = state.charsTyped + 1;

  // Find the active target. Active = the lowest word with at least one letter
  // already typed, OR if none, the lowest word whose first letter matches.
  const lowestTypedIdx = pickActive(state.words, lower);
  if (lowestTypedIdx === -1) {
    // missed: combo break is gentle (no full reset; just no bonus)
    return { ...state, charsTyped };
  }
  const target = state.words[lowestTypedIdx];
  const expected = target.text[target.typed];
  if (expected !== lower) {
    // Wrong key on active word — break the typed progress on that word, but
    // keep combo (less punishing). Combo only resets on missed word.
    const next = { ...target, typed: 0 };
    const words = [...state.words];
    words[lowestTypedIdx] = next;
    return { ...state, words, charsTyped };
  }

  // Correct keystroke
  const newTyped = target.typed + 1;
  const charsCorrect = state.charsCorrect + 1;

  if (newTyped >= target.text.length) {
    // Word completed → kill, combo, score, particles
    const words = state.words.slice();
    words.splice(lowestTypedIdx, 1);
    const combo = state.combo + 1;
    const tier = comboTier(combo);
    const wordPoints = target.text.length * 10;
    const points = Math.floor(wordPoints * tier);
    const now = performance.now();

    const particles: Particle[] = state.particles.slice();
    const floats: FloatingScore[] = state.floats.slice();
    for (let i = 0; i < 22; i++) {
      particles.push(makeParticle(target.x * arenaWidth, target.y, target.hue));
    }
    floats.push({
      id: nextId(),
      x: target.x * arenaWidth,
      y: target.y,
      text: `+${points}${combo > 1 ? ` ×${combo}` : ''}`,
      hue: target.hue,
      bornAt: now,
    });

    return {
      ...state,
      words,
      particles,
      floats,
      score: state.score + points,
      combo,
      bestCombo: Math.max(state.bestCombo, combo),
      killCount: state.killCount + 1,
      charsTyped,
      charsCorrect,
    };
  }

  // Mid-word: update typed counter
  const words = state.words.slice();
  words[lowestTypedIdx] = { ...target, typed: newTyped };
  return { ...state, words, charsTyped, charsCorrect };
}

// Choose the most relevant target word for an incoming keystroke.
function pickActive(words: FallingWord[], ch: string): number {
  // Prefer words already in progress with the matching next char.
  let bestInProgress = -1;
  let bestInProgressY = -Infinity;
  let bestStart = -1;
  let bestStartY = -Infinity;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (w.typed > 0) {
      // Already targeted; the next keystroke should still go to this word
      // even if it's wrong (so we can mark a mistake). Pick lowest of those.
      if (w.y > bestInProgressY) { bestInProgressY = w.y; bestInProgress = i; }
    } else if (w.text.startsWith(ch)) {
      if (w.y > bestStartY) { bestStartY = w.y; bestStart = i; }
    }
  }
  if (bestInProgress !== -1) return bestInProgress;
  return bestStart;
}

// Score multiplier per kill streak.
export function comboTier(combo: number): number {
  if (combo >= 50) return 5;
  if (combo >= 25) return 4;
  if (combo >= 12) return 3;
  if (combo >= 5)  return 2;
  return 1;
}

export function comboColor(combo: number): string {
  if (combo >= 50) return 'text-fuchsia-300';
  if (combo >= 25) return 'text-rose-300';
  if (combo >= 12) return 'text-amber-300';
  if (combo >= 5)  return 'text-emerald-300';
  return 'text-slate-300';
}

export function pause(state: GameState): GameState {
  return state.phase === 'playing' ? { ...state, phase: 'paused' } : state;
}
export function resume(state: GameState): GameState {
  return state.phase === 'paused' ? { ...state, phase: 'playing' } : state;
}
