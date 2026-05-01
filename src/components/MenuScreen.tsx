import { motion } from 'motion/react';
import { Keyboard, Trophy, Play } from 'lucide-react';

interface Props {
  highScore: number;
  onStart: () => void;
}

export function MenuScreen({ highScore, onStart }: Props) {
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center p-6 bg-slate-950/70 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="max-w-xl w-full text-center"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 mb-6 rounded-full border border-fuchsia-500/30 bg-fuchsia-950/30 text-fuchsia-300 text-[10px] uppercase font-black tracking-[0.3em]">
          <Keyboard size={12} /> Keyboard required
        </div>

        <h1 className="text-6xl md:text-8xl font-black tracking-tighter italic uppercase mb-4">
          <span className="bg-gradient-to-br from-fuchsia-300 via-violet-300 to-blue-300 bg-clip-text text-transparent">Type</span>
          <span className="bg-gradient-to-br from-amber-300 via-rose-300 to-fuchsia-400 bg-clip-text text-transparent">Storm</span>
        </h1>

        <p className="text-slate-300 text-base md:text-lg leading-relaxed mb-8">
          Words fall from the sky. <span className="text-emerald-300 font-bold">Type them</span> before they hit the deck.
          Build combos, unlock multipliers, survive the storm.
        </p>

        <div className="grid grid-cols-3 gap-3 mb-8 text-left">
          <Tip k="A–Z" v="Type the letter to attack" />
          <Tip k="Combo" v="×5 → ×12 → ×25 → ×50" />
          <Tip k="Esc" v="Pause anytime" />
        </div>

        <button
          onClick={onStart}
          autoFocus
          className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-br from-fuchsia-600 to-violet-600 hover:from-fuchsia-500 hover:to-violet-500 text-white font-black uppercase tracking-widest text-sm shadow-2xl shadow-fuchsia-900/40 glow-pulse transition-all"
        >
          <Play size={16} fill="currentColor" /> Start typing
        </button>

        {highScore > 0 && (
          <div className="mt-6 inline-flex items-center gap-2 text-amber-300 font-mono text-xs">
            <Trophy size={14} /> Best: {highScore.toLocaleString()}
          </div>
        )}

        <div className="mt-10 text-[10px] text-slate-500 uppercase tracking-[0.3em] font-mono">
          Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-white">Space</kbd> or <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-white">Enter</kbd> to start
        </div>
      </motion.div>
    </div>
  );
}

function Tip({ k, v }: { k: string; v: string }) {
  return (
    <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/60">
      <div className="text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">{k}</div>
      <div className="text-xs font-bold text-slate-200">{v}</div>
    </div>
  );
}
