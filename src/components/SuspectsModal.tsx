import React from 'react';
import { X, MessageSquare, AlertTriangle } from 'lucide-react';
import { GAME_IMAGES } from '../data/assets';
import {
  CONTRADICTIONS,
  EVIDENCE_ITEMS,
  ROOMS,
  SUSPECTS,
  type SuspectId,
} from '../data/mysteryCanonical';
import { useGameStore } from '../store/gameStore';

const SUSPECT_ORDER: SuspectId[] = ['alex', 'sarah', 'ryan', 'emma'];

export const SuspectsModal: React.FC = () => {
  const suspectSuspicion = useGameStore((s) => s.suspectSuspicion);
  const suspectMood = useGameStore((s) => s.suspectMood);
  const detectedContradictionIds = useGameStore((s) => s.detectedContradictionIds);
  const discoveredEvidenceIds = useGameStore((s) => s.discoveredEvidenceIds);

  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const openInterrogation = useGameStore((s) => s.openInterrogation);
  const triggerContradictionById = useGameStore((s) => s.triggerContradictionById);

  const discoveredSet = new Set(discoveredEvidenceIds);

  return (
    <div className="fixed inset-0 z-40 bg-black/80 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl max-h-[88vh] bg-[#121017] border border-amber-200/20 rounded-xl flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-amber-200/15">
          <div>
            <h2 className="font-display text-xl font-bold text-[#f5ead6]">Suspect Database</h2>
            <p className="text-xs font-mono-tabular text-stone-400">
              Compare alibis, track suspicion levels, and launch AI interrogations
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal('none')}
            aria-label="Close Suspect Database"
            className="p-2 rounded-lg bg-[#1d1925] hover:bg-[#2a2436] text-stone-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
          {SUSPECT_ORDER.map((id) => {
            const s = SUSPECTS[id];
            const suspicion = suspectSuspicion[id];
            const mood = suspectMood[id];
            const suspectContradictions = CONTRADICTIONS.filter((c) => c.suspectId === id);
            const foundContradictions = suspectContradictions.filter((c) =>
              detectedContradictionIds.includes(c.id),
            );
            const readyContradiction = suspectContradictions.find(
              (c) =>
                !detectedContradictionIds.includes(c.id) &&
                c.requiredEvidenceIds.every((evId) => discoveredSet.has(evId)),
            );
            const relatedCluesCount = EVIDENCE_ITEMS.filter(
              (e) => e.relatedSuspect === id && discoveredSet.has(e.id),
            ).length;

            return (
              <div
                key={id}
                className="bg-[#17141e] border border-amber-200/15 rounded-xl p-4 flex flex-col gap-3"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={GAME_IMAGES.suspects[id]}
                    alt={s.name}
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 rounded-lg object-cover pixelated border border-amber-200/20 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display text-lg font-bold text-[#f5ead6]">{s.name}</h3>
                    <div className="text-xs font-mono-tabular text-amber-400 mb-2">
                      {s.role} · {ROOMS[s.roomId].name}
                    </div>
                    <div className="flex items-center justify-between text-xs font-mono-tabular text-stone-300 mb-1">
                      <span>Suspicion: {suspicion}% · Mood: {mood}</span>
                      <span>Linked Clues: {relatedCluesCount}</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#0c0a10] rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          suspicion >= 70 ? 'bg-red-600' : suspicion >= 45 ? 'bg-amber-500' : 'bg-stone-400'
                        }`}
                        style={{ width: `${suspicion}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="text-xs text-stone-300 space-y-1.5 leading-relaxed">
                  <div>
                    <span className="text-amber-300 font-semibold">Backstory: </span>
                    {s.backstory}
                  </div>
                  <div>
                    <span className="text-amber-300 font-semibold">Claimed Alibi ({s.alibiTimestamp}): </span>
                    {s.alibi}
                  </div>
                  <div>
                    <span className="text-amber-300 font-semibold">Potential Motive: </span>
                    {s.motive}
                  </div>
                </div>

                {foundContradictions.length > 0 && (
                  <div className="p-2.5 rounded bg-red-950/35 border border-red-500/35 text-xs text-red-200">
                    <div className="font-semibold mb-0.5">
                      Exposed Contradiction: {foundContradictions[0].title}
                    </div>
                    <p className="text-red-200/80">{foundContradictions[0].explanation}</p>
                  </div>
                )}

                <div className="mt-auto pt-2 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openInterrogation(id)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-800 hover:bg-red-700 text-xs font-semibold text-[#f5ead6] cursor-pointer whitespace-nowrap"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Interrogate</span>
                  </button>

                  {readyContradiction && (
                    <button
                      type="button"
                      onClick={() => triggerContradictionById(readyContradiction.id)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-xs font-semibold text-black cursor-pointer whitespace-nowrap"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Expose Contradiction</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
