export type Phase = 'menu' | 'playing' | 'paused' | 'over';

export interface FallingWord {
  id: number;
  text: string;
  typed: number;          // count of correctly-typed leading characters
  x: number;              // horizontal position [0..1] (fraction of arena width)
  y: number;              // vertical position in pixels from top of arena
  speed: number;          // pixels per second
  hue: number;            // HSL hue 0..360 used for the bubble color
  spawnedAt: number;      // performance.now() ms — used for WPM
  bonus?: 'slow' | 'bomb' | 'shield';
}

export interface Particle {
  id: number;
  x: number;              // px from arena left
  y: number;              // px from arena top
  vx: number;
  vy: number;
  life: number;           // remaining seconds
  hue: number;
  size: number;
}

export interface FloatingScore {
  id: number;
  x: number;
  y: number;
  text: string;
  hue: number;
  bornAt: number;         // performance.now()
}

export interface WaveBanner {
  id: number;
  text: string;
  subtext: string;
  bornAt: number;
}

export interface GameState {
  phase: Phase;
  hp: number;
  maxHp: number;
  score: number;
  combo: number;
  bestCombo: number;
  wave: number;
  startedAt: number;
  charsTyped: number;
  charsCorrect: number;
  killCount: number;
  shakeUntil: number;
  slowUntil: number;       // bonus: words fall slower
  shieldUntil: number;     // bonus: next miss absorbed
  words: FallingWord[];
  particles: Particle[];
  floats: FloatingScore[];
  banners: WaveBanner[];
  highScore: number;
}
