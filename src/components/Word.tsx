import { FallingWord } from '../types.ts';

interface Props {
  word: FallingWord;
  arenaWidth: number;
  active: boolean;
}

// Render a single falling word as a glowing pill with per-letter coloring.
// Letters typed so far are emerald/bold; the cursor blinks under the next
// letter; remaining letters are dim. Active word (the one currently being
// typed) gets a brighter outline and pulse so the player can never lose it.
export function Word({ word, arenaWidth, active }: Props) {
  const px = word.x * arenaWidth;
  const isUntouched = word.typed === 0;

  const pillBg = `linear-gradient(180deg, hsla(${word.hue}, 80%, 22%, 0.85), hsla(${word.hue}, 70%, 14%, 0.85))`;
  const ring = active
    ? `0 0 0 2px hsl(${word.hue}, 90%, 65%), 0 0 30px 4px hsla(${word.hue}, 90%, 60%, 0.55)`
    : `0 0 0 1px hsla(${word.hue}, 70%, 50%, 0.4)`;

  return (
    <div
      className="absolute pointer-events-none select-none -translate-x-1/2"
      style={{
        left: px,
        top: word.y,
        background: pillBg,
        borderRadius: 999,
        padding: '6px 14px',
        boxShadow: ring,
        transition: 'box-shadow 80ms linear',
      }}
    >
      <span className="font-mono text-[15px] md:text-[17px] font-bold tracking-wide whitespace-nowrap">
        {Array.from(word.text).map((c, i) => {
          if (i < word.typed) {
            return <span key={i} className="text-emerald-300 drop-shadow-[0_0_6px_rgba(110,231,183,0.6)]">{c}</span>;
          }
          if (i === word.typed && active) {
            return (
              <span key={i} className="relative text-white">
                {c}
                <span className="caret absolute left-0 right-0 -bottom-1 h-[2px] bg-emerald-300 rounded" />
              </span>
            );
          }
          return <span key={i} className={isUntouched ? 'text-slate-300' : 'text-slate-400'}>{c}</span>;
        })}
      </span>
    </div>
  );
}
