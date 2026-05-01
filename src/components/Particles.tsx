import { Particle, FloatingScore } from '../types.ts';

interface Props {
  particles: Particle[];
  floats: FloatingScore[];
  now: number;
}

// Particles and floating score numbers. Each particle renders as a tiny div
// with HSL color matching its source word; opacity fades with remaining life.
export function ParticlesLayer({ particles, floats, now }: Props) {
  return (
    <>
      {particles.map(p => {
        const alpha = Math.max(0, Math.min(1, p.life));
        return (
          <div
            key={p.id}
            className="absolute pointer-events-none rounded-full"
            style={{
              left: p.x - p.size / 2,
              top: p.y - p.size / 2,
              width: p.size,
              height: p.size,
              background: `hsla(${p.hue}, 90%, 65%, ${alpha})`,
              boxShadow: `0 0 ${p.size * 3}px hsla(${p.hue}, 95%, 60%, ${alpha * 0.7})`,
            }}
          />
        );
      })}

      {floats.map(f => {
        const t = (now - f.bornAt) / 900;
        const y = f.y - t * 60;
        const opacity = 1 - t;
        return (
          <div
            key={f.id}
            className="absolute pointer-events-none -translate-x-1/2 font-black font-mono text-base md:text-lg tabular-nums"
            style={{
              left: f.x,
              top: y,
              color: `hsl(${f.hue}, 95%, 70%)`,
              textShadow: `0 0 16px hsla(${f.hue}, 95%, 60%, 0.8)`,
              opacity,
            }}
          >
            {f.text}
          </div>
        );
      })}
    </>
  );
}
