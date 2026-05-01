import { motion } from 'motion/react';
import { Skull, RotateCcw, Trophy } from 'lucide-react';
import { GameState } from '../types.ts';

interface Props {
  state: GameState;
  wpm: number;
  accuracy: number;
  onRestart: () => void;
}

export function GameOverScreen({ state, wpm, accuracy, onRestart }: Props) {
  const newRecord = state.score > 0 && state.score >= state.highScore;

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center p-6 bg-slate-950/85 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="max-w-md w-full text-center bg-slate-900/80 border border-rose-500/30 rounded-3xl p-8 shadow-2xl shadow-rose-900/40"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 mb-4">
          <Skull size={28} />
        </div>
        <div className="text-[10px] uppercase font-black tracking-[0.3em] text-rose-300 mb-2">Storm overcame you</div>
        <h2 className="text-3xl md:text-4xl font-black italic tracking-tight text-white mb-6">{newRecord ? 'New Record!' : 'Reached Wave ' + state.wave}</h2>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <Stat label="Score" value={state.score.toLocaleString()} accent="text-amber-300" />
          <Stat label="Best Combo" value={`×${state.bestCombo}`} accent="text-fuchsia-300" />
          <Stat label="WPM" value={Math.round(wpm).toString()} accent="text-emerald-300" />
          <Stat label="Accuracy" value={`${Math.round(accuracy * 100)}%`} accent="text-blue-300" />
        </div>

        {state.highScore > 0 && (
          <div className="mb-6 inline-flex items-center gap-2 text-xs font-mono text-amber-300/80">
            <Trophy size={12} /> All-time best: {state.highScore.toLocaleString()}
          </div>
        )}

        <button
          onClick={onRestart}
          autoFocus
          className="w-full py-4 bg-gradient-to-br from-rose-600 to-fuchsia-600 hover:from-rose-500 hover:to-fuchsia-500 text-white font-black uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg"
        >
          <RotateCcw size={16} /> Run it back
        </button>

        <div className="mt-4 text-[10px] text-slate-500 uppercase tracking-[0.3em] font-mono">
          Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-white">Space</kbd> to retry
        </div>
      </motion.div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
      <div className="text-[9px] uppercase font-mono tracking-widest text-slate-500 mb-0.5">{label}</div>
      <div className={`text-xl font-black tabular-nums ${accent}`}>{value}</div>
    </div>
  );
}
