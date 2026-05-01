import { Heart, Trophy, Zap, Activity } from 'lucide-react';
import { GameState } from '../types.ts';
import { comboColor, comboTier } from '../engine.ts';

interface Props {
  state: GameState;
  wpm: number;
  accuracy: number;
}

export function Hud({ state, wpm, accuracy }: Props) {
  const tier = comboTier(state.combo);

  return (
    <div className="absolute inset-x-0 top-0 z-20 flex items-start justify-between p-4 md:p-6 pointer-events-none">
      {/* HP + wave */}
      <div className="flex flex-col gap-2 pointer-events-auto">
        <div className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-slate-950/70 border border-slate-800 backdrop-blur-md">
          {Array.from({ length: state.maxHp }).map((_, i) => (
            <Heart
              key={i}
              size={18}
              className={i < state.hp ? 'text-red-500 fill-red-500' : 'text-slate-700'}
            />
          ))}
        </div>
        <div className="px-3 py-1.5 rounded-xl bg-slate-950/70 border border-slate-800 backdrop-blur-md text-[10px] uppercase tracking-[0.3em] font-black text-blue-300">
          Wave {state.wave}
        </div>
      </div>

      {/* Combo center */}
      <div className="text-center pointer-events-none">
        <div className={`font-black tabular-nums ${comboColor(state.combo)} drop-shadow-[0_0_18px_currentColor]`} style={{ fontSize: state.combo >= 5 ? 56 : 40, lineHeight: 1 }}>
          {state.combo > 0 ? `×${state.combo}` : '—'}
        </div>
        <div className="text-[10px] uppercase tracking-[0.3em] font-black text-slate-400 mt-1">
          {state.combo > 0 ? `${tier}× points` : 'combo'}
        </div>
      </div>

      {/* Score + stats */}
      <div className="flex flex-col items-end gap-2 pointer-events-auto">
        <div className="px-4 py-2 rounded-2xl bg-slate-950/70 border border-slate-800 backdrop-blur-md flex items-center gap-2">
          <Trophy size={14} className="text-amber-400" />
          <span className="text-2xl md:text-3xl font-black tabular-nums">{state.score.toLocaleString()}</span>
        </div>
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest font-black text-slate-400">
          <span className="px-2 py-1 rounded-lg bg-slate-950/70 border border-slate-800 flex items-center gap-1">
            <Activity size={11} className="text-emerald-400" /> {Math.round(wpm)} WPM
          </span>
          <span className="px-2 py-1 rounded-lg bg-slate-950/70 border border-slate-800 flex items-center gap-1">
            <Zap size={11} className="text-blue-300" /> {Math.round(accuracy * 100)}%
          </span>
        </div>
      </div>
    </div>
  );
}
