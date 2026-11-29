import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { GAME_IMAGES } from '../data/assets';
import { useGameStore } from '../store/gameStore';
import { soundEngine } from '../audio/soundEngine';

const INTRO_LINES = [
  'Friday, 5:47 PM.',
  'A prototype has disappeared.',
  'The laboratory was locked.',
  'The cameras stopped recording.',
  'Four students have different stories.',
  '',
  "But one detail doesn't fit.",
  '',
  'Your investigation begins now.',
];

export const StoryIntro: React.FC = () => {
  const setScreen = useGameStore((s) => s.setScreen);
  const [visibleLines, setVisibleLines] = useState(1);

  useEffect(() => {
    if (visibleLines >= INTRO_LINES.length) return;
    const timer = setTimeout(() => {
      setVisibleLines((n) => n + 1);
    }, 620);
    return () => clearTimeout(timer);
  }, [visibleLines]);

  const isDone = visibleLines >= INTRO_LINES.length;

  return (
    <div className="relative w-full h-full min-h-screen bg-[#09080b] flex items-center justify-center p-6 overflow-hidden">
      <img
        src={GAME_IMAGES.nexusCore}
        alt="NEXUS prototype core"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-15 pixelated"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#09080b]/85 via-[#09080b]/75 to-[#09080b]" />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative z-10 w-full max-w-2xl p-8 md:p-12 bg-[#121017]/95 border border-amber-200/15 rounded-xl shadow-2xl"
      >
        <div className="text-xs font-mono-tabular text-red-400 uppercase tracking-widest mb-6">
          Incident Briefing · Science Wing
        </div>

        <div className="space-y-2.5 min-h-[270px] font-mono-tabular text-base md:text-lg leading-relaxed text-[#f5ead6]">
          {INTRO_LINES.slice(0, visibleLines).map((line, idx) => (
            <motion.p
              key={idx}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={
                line.includes('5:47 PM')
                  ? 'text-amber-400 font-bold text-xl mb-3'
                  : line.includes("doesn't fit")
                    ? 'text-red-400 font-semibold'
                    : line.includes('begins now')
                      ? 'text-amber-200 font-semibold pt-2'
                      : 'text-[#e8d5b7]'
              }
            >
              {line || '\u00A0'}
            </motion.p>
          ))}
        </div>

        <div className="mt-8 flex items-center justify-between gap-4 pt-6 border-t border-amber-200/15">
          {!isDone ? (
            <button
              type="button"
              onClick={() => setVisibleLines(INTRO_LINES.length)}
              className="text-xs font-mono-tabular text-stone-400 hover:text-amber-200 transition-colors cursor-pointer"
            >
              Reveal Full Briefing
            </button>
          ) : (
            <span className="text-xs font-mono-tabular text-amber-400/80">
              Review suspect files before entering the Science Lab.
            </span>
          )}

          <button
            type="button"
            onClick={() => {
              soundEngine.play('sfx_terminal');
              setScreen('dossier');
            }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-red-800 hover:bg-red-700 text-[#f5ead6] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Inspect Suspect Files</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
