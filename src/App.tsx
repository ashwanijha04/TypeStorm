import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GameState } from './types.ts';
import {
  freshGame,
  startGame,
  step,
  applyKey,
  pause,
  resume,
} from './engine.ts';
import { Word } from './components/Word.tsx';
import { ParticlesLayer } from './components/Particles.tsx';
import { Hud } from './components/Hud.tsx';
import { MenuScreen } from './components/MenuScreen.tsx';
import { GameOverScreen } from './components/GameOverScreen.tsx';

export default function App() {
  // Authoritative game state lives in a ref so the 60fps loop never stalls
  // on React reconciliation. We force a re-render each frame via `tick`.
  const stateRef = useRef<GameState>(freshGame());
  const [, setTick] = useState(0);
  const arenaRef = useRef<HTMLDivElement>(null);
  const arenaSize = useRef({ w: 800, h: 600 });
  const lastFrame = useRef<number>(performance.now());

  // Measure arena once + on resize.
  useLayoutEffect(() => {
    const measure = () => {
      const el = arenaRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      arenaSize.current = { w: rect.width, h: rect.height };
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Main RAF loop.
  useEffect(() => {
    let raf = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastFrame.current) / 1000);
      lastFrame.current = now;
      const { w, h } = arenaSize.current;
      stateRef.current = step(stateRef.current, dt, h, w, now);
      setTick(t => (t + 1) % 1_000_000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Global key handling. Letters drive gameplay; Esc pauses; Space starts/restarts.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Allow keystrokes anywhere — the entire viewport is the game.
      const phase = stateRef.current.phase;
      if (e.key === 'Escape') {
        if (phase === 'playing') stateRef.current = pause(stateRef.current);
        else if (phase === 'paused') stateRef.current = resume(stateRef.current);
        setTick(t => t + 1);
        return;
      }
      if ((e.key === ' ' || e.key === 'Enter')) {
        if (phase === 'menu' || phase === 'over') {
          e.preventDefault();
          stateRef.current = startGame(stateRef.current);
          lastFrame.current = performance.now();
          setTick(t => t + 1);
          return;
        }
        if (phase === 'paused') {
          e.preventDefault();
          stateRef.current = resume(stateRef.current);
          setTick(t => t + 1);
          return;
        }
      }
      if (phase === 'playing' && e.key.length === 1) {
        // Don't preventDefault — we want browsers' default to keep working
        // for shortcuts (e.g. cmd+R). Letters in a-z range get applied.
        stateRef.current = applyKey(stateRef.current, e.key, arenaSize.current.w);
        setTick(t => t + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const state = stateRef.current;
  const now = performance.now();
  const elapsed = state.startedAt > 0 ? (now - state.startedAt) / 1000 / 60 : 0; // minutes
  const wpm = elapsed > 0.05 ? state.charsCorrect / 5 / elapsed : 0;
  const accuracy = state.charsTyped > 0 ? state.charsCorrect / state.charsTyped : 1;

  // Find which word the keystroke loop would currently target so we can
  // outline it. Mirrors pickActive logic: prefer in-progress word, else lowest.
  const activeId = (() => {
    let best = -1, bestY = -Infinity;
    for (const w of state.words) {
      if (w.typed > 0 && w.y > bestY) { bestY = w.y; best = w.id; }
    }
    return best;
  })();

  const shaking = now < state.shakeUntil;
  const showHud = state.phase === 'playing' || state.phase === 'paused';

  return (
    <div className={`relative w-screen h-screen overflow-hidden ${shaking ? 'shake' : ''}`}>
      {/* Decorative starfield */}
      <Stars />

      {/* Arena where words fall */}
      <div ref={arenaRef} className="absolute inset-0">
        {showHud && <Hud state={state} wpm={wpm} accuracy={accuracy} />}

        {state.words.map(w => (
          <Word key={w.id} word={w} arenaWidth={arenaSize.current.w} active={w.id === activeId} />
        ))}

        <ParticlesLayer particles={state.particles} floats={state.floats} now={now} />

        {/* Floor line */}
        <div className="absolute inset-x-0 bottom-0 h-12 pointer-events-none bg-gradient-to-t from-rose-500/20 via-rose-500/5 to-transparent border-t border-rose-500/30" />

        {/* Wave banners */}
        {state.banners.map(b => (
          <div key={b.id} className="absolute left-1/2 top-1/2 wave-flash pointer-events-none text-center">
            <div className="text-5xl md:text-7xl font-black italic tracking-tighter bg-gradient-to-br from-fuchsia-300 via-rose-300 to-amber-300 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(244,114,182,0.6)]">
              {b.text}
            </div>
            <div className="text-[10px] md:text-xs uppercase font-black tracking-[0.4em] text-slate-300 mt-2">
              {b.subtext}
            </div>
          </div>
        ))}

        {state.phase === 'paused' && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm">
            <div className="text-center">
              <div className="text-6xl font-black italic tracking-tighter bg-gradient-to-br from-blue-300 to-fuchsia-300 bg-clip-text text-transparent mb-2">
                PAUSED
              </div>
              <div className="text-xs uppercase tracking-[0.3em] text-slate-400 font-mono">
                Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-white">Esc</kbd> or <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-white">Space</kbd> to resume
              </div>
            </div>
          </div>
        )}
      </div>

      {state.phase === 'menu' && (
        <MenuScreen
          highScore={state.highScore}
          onStart={() => {
            stateRef.current = startGame(stateRef.current);
            lastFrame.current = performance.now();
            setTick(t => t + 1);
          }}
        />
      )}

      {state.phase === 'over' && (
        <GameOverScreen
          state={state}
          wpm={wpm}
          accuracy={accuracy}
          onRestart={() => {
            stateRef.current = startGame(stateRef.current);
            lastFrame.current = performance.now();
            setTick(t => t + 1);
          }}
        />
      )}
    </div>
  );
}

// Tiny non-interactive starfield. Pure CSS, no JS overhead.
function Stars() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <div className="absolute inset-0 opacity-50" style={{
        background: 'radial-gradient(2px 2px at 20% 30%, white, transparent 50%), radial-gradient(1px 1px at 70% 80%, white, transparent 50%), radial-gradient(1.5px 1.5px at 40% 70%, white, transparent 50%), radial-gradient(1px 1px at 80% 20%, #c4b5fd, transparent 50%), radial-gradient(1.5px 1.5px at 10% 90%, #f9a8d4, transparent 50%)',
        backgroundSize: '300px 300px',
      }} />
      <div className="absolute inset-0 opacity-30" style={{
        background: 'radial-gradient(1px 1px at 25% 60%, white, transparent 50%), radial-gradient(2px 2px at 60% 40%, #93c5fd, transparent 50%), radial-gradient(1px 1px at 90% 10%, white, transparent 50%)',
        backgroundSize: '500px 500px',
      }} />
    </div>
  );
}
