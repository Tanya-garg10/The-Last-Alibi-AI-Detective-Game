import React from 'react';
import { motion } from 'motion/react';
import { RotateCcw, Home, ShieldCheck, AlertTriangle, Sparkles } from 'lucide-react';
import { GAME_IMAGES } from '../data/assets';
import { CONTRADICTIONS, EVIDENCE_ITEMS, MEMORY_FRAGMENTS } from '../data/mysteryCanonical';
import { useGameStore } from '../store/gameStore';

export const EndingScreen: React.FC = () => {
  const endingResult = useGameStore((s) => s.endingResult);
  const discoveredEvidenceIds = useGameStore((s) => s.discoveredEvidenceIds);
  const detectedContradictionIds = useGameStore((s) => s.detectedContradictionIds);
  const reconstructedMemoryIds = useGameStore((s) => s.reconstructedMemoryIds);
  const startNewInvestigation = useGameStore((s) => s.startNewInvestigation);
  const setScreen = useGameStore((s) => s.setScreen);

  if (!endingResult) return null;

  const isHidden = endingResult.ending === 'THE_HIDDEN_TRUTH';
  const isTrue = endingResult.ending === 'TRUE_DETECTIVE';

  return (
    <div className="relative w-full min-h-screen bg-[#09080b] flex items-center justify-center p-6 overflow-hidden">
      <img
        src={isHidden || isTrue ? GAME_IMAGES.nexusCore : GAME_IMAGES.schoolNightRain}
        alt={endingResult.title}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-20 pixelated"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#09080b] via-[#09080b]/80 to-[#09080b]" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className={`relative z-10 w-full max-w-3xl p-8 md:p-10 rounded-xl bg-[#121017]/95 border shadow-2xl ${
          isHidden
            ? 'border-amber-400/60'
            : isTrue
              ? 'border-amber-200/35'
              : 'border-red-600/60'
        }`}
      >
        <div className="flex items-center gap-2 text-xs font-mono-tabular uppercase tracking-widest mb-3">
          {isHidden ? (
            <>
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span className="text-amber-400">Ending III · Complete Case Reconstruction</span>
            </>
          ) : isTrue ? (
            <>
              <ShieldCheck className="w-4 h-4 text-amber-300" />
              <span className="text-amber-300">Ending I · Case Solved</span>
            </>
          ) : (
            <>
              <AlertTriangle className="w-4 h-4 text-red-400" />
              <span className="text-red-400">Ending II · Case Unresolved</span>
            </>
          )}
        </div>

        <h1 className="font-display text-3xl md:text-5xl font-extrabold text-[#f5ead6] mb-2">
          {endingResult.title}
        </h1>
        <p className="text-base font-medium text-amber-300 mb-6">{endingResult.headline}</p>

        <p className="text-sm md:text-base text-[#e8d5b7] leading-relaxed mb-6">
          {endingResult.summary}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-lg bg-[#181520] border border-amber-200/15 mb-6 font-mono-tabular text-xs">
          <div>
            <div className="text-stone-400">Clues</div>
            <div className="text-base font-bold text-[#f5ead6]">
              {discoveredEvidenceIds.length}/{EVIDENCE_ITEMS.length}
            </div>
          </div>
          <div>
            <div className="text-stone-400">Contradictions</div>
            <div className="text-base font-bold text-[#f5ead6]">
              {detectedContradictionIds.length}/{CONTRADICTIONS.length}
            </div>
          </div>
          <div>
            <div className="text-stone-400">Memories</div>
            <div className="text-base font-bold text-[#f5ead6]">
              {reconstructedMemoryIds.length}/{MEMORY_FRAGMENTS.length}
            </div>
          </div>
          <div>
            <div className="text-stone-400">Case Score</div>
            <div className="text-base font-bold text-amber-400">{endingResult.score}%</div>
          </div>
        </div>

        <div className="space-y-1.5 mb-8 text-xs text-stone-300">
          {endingResult.feedbackPoints.map((pt, idx) => (
            <div key={idx}>· {pt}</div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-5 border-t border-amber-200/15">
          {!isHidden && (
            <button
              type="button"
              onClick={() => setScreen('playing')}
              className="px-5 py-2.5 rounded-lg bg-[#1d1926] hover:bg-[#292336] border border-amber-200/20 text-sm font-medium text-amber-100 cursor-pointer"
            >
              Resume Before Accusation
            </button>
          )}
          <button
            type="button"
            onClick={startNewInvestigation}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-red-800 hover:bg-red-700 text-sm font-semibold text-[#f5ead6] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again</span>
          </button>
          <button
            type="button"
            onClick={() => setScreen('menu')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#17141e] hover:bg-[#221d2b] border border-amber-200/15 text-sm font-medium text-stone-300 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Main Menu</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
