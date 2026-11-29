import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { GAME_IMAGES } from '../data/assets';
import { ROOMS, SUSPECTS, type SuspectId } from '../data/mysteryCanonical';
import { useGameStore } from '../store/gameStore';
import { soundEngine } from '../audio/soundEngine';

const ORDER: SuspectId[] = ['alex', 'sarah', 'ryan', 'emma'];

export const SuspectDossierIntro: React.FC = () => {
  const setScreen = useGameStore((s) => s.setScreen);

  return (
    <div className="w-full min-h-screen bg-[#09080b] px-4 py-8 md:px-10 md:py-10 flex flex-col justify-center">
      <div className="max-w-5xl mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-xs font-mono-tabular text-amber-400 uppercase tracking-widest mb-2">
              Academy Access Roster · 5:00 PM – 6:00 PM
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-[#f5ead6]">
              Persons of Interest
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.play('sfx_door');
              setScreen('playing');
            }}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-red-800 hover:bg-red-700 text-[#f5ead6] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Enter Science Laboratory</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {ORDER.map((id, idx) => {
            const s = SUSPECTS[id];
            return (
              <motion.div
                key={id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.08 }}
                className="bg-[#131118] border border-amber-200/15 rounded-xl overflow-hidden flex flex-col"
              >
                <div className="aspect-square bg-[#0d0b10] relative overflow-hidden">
                  <img
                    src={GAME_IMAGES.suspects[id]}
                    alt={s.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover pixelated"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#131118] to-transparent" />
                </div>

                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-display text-lg font-bold text-[#f5ead6]">{s.name}</h3>
                  <div className="text-xs text-amber-400/90 font-mono-tabular mb-3">
                    {s.role} · {ROOMS[s.roomId].shortName}
                  </div>
                  <p className="text-xs text-stone-300 leading-relaxed mb-3">{s.personality}</p>
                  <div className="mt-auto pt-3 border-t border-amber-200/10 text-xs text-stone-400">
                    <span className="text-amber-200/90 font-semibold">Claimed Alibi: </span>
                    {s.alibi}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
