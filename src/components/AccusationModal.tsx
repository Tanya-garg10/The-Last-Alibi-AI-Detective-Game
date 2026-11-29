import React, { useState } from 'react';
import { X, Gavel, AlertCircle } from 'lucide-react';
import {
  ACCUSATION_METHODS,
  ACCUSATION_MOTIVES,
  CONTRADICTIONS,
  EVIDENCE_ITEMS,
  MEMORY_FRAGMENTS,
  SUSPECTS,
  type SuspectId,
} from '../data/mysteryCanonical';
import { useGameStore } from '../store/gameStore';

const SUSPECT_IDS: SuspectId[] = ['alex', 'sarah', 'ryan', 'emma'];

export const AccusationModal: React.FC = () => {
  const discoveredEvidenceIds = useGameStore((s) => s.discoveredEvidenceIds);
  const detectedContradictionIds = useGameStore((s) => s.detectedContradictionIds);
  const reconstructedMemoryIds = useGameStore((s) => s.reconstructedMemoryIds);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const submitAccusation = useGameStore((s) => s.submitAccusation);

  const [suspectId, setSuspectId] = useState<SuspectId>('ryan');
  const [motiveId, setMotiveId] = useState<string>(ACCUSATION_MOTIVES[0].id);
  const [methodId, setMethodId] = useState<string>(ACCUSATION_METHODS[0].id);
  const [supportingEvidenceIds, setSupportingEvidenceIds] = useState<string[]>([]);
  const [explanation, setExplanation] = useState('');

  const discoveredItems = EVIDENCE_ITEMS.filter((e) => discoveredEvidenceIds.includes(e.id));
  const unlockedHiddenTruthOption =
    discoveredEvidenceIds.length >= EVIDENCE_ITEMS.length &&
    detectedContradictionIds.length >= CONTRADICTIONS.length &&
    reconstructedMemoryIds.length >= MEMORY_FRAGMENTS.length;

  const readyToAccuse = discoveredEvidenceIds.length >= 6;

  const toggleEvidence = (id: string) => {
    setSupportingEvidenceIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 4) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitAccusation({
      suspectId,
      motiveId,
      methodId,
      supportingEvidenceIds,
      explanation: explanation.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-40 bg-black/85 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl max-h-[90vh] bg-[#121017] border border-red-500/35 rounded-xl flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-200/15 bg-[#161117]">
          <div className="flex items-center gap-2.5">
            <Gavel className="w-5 h-5 text-red-400" />
            <div>
              <h2 className="font-display text-xl font-bold text-[#f5ead6]">Final Accusation</h2>
              <p className="text-xs font-mono-tabular text-stone-400">
                Clues: {discoveredEvidenceIds.length}/{EVIDENCE_ITEMS.length} · Contradictions:{' '}
                {detectedContradictionIds.length}/{CONTRADICTIONS.length} · Memories:{' '}
                {reconstructedMemoryIds.length}/{MEMORY_FRAGMENTS.length}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal('none')}
            aria-label="Close Accusation"
            className="p-2 rounded-lg bg-[#1d1925] hover:bg-[#2a2436] text-stone-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {!readyToAccuse && (
            <div className="p-4 rounded-lg bg-amber-950/35 border border-amber-400/40 flex items-start gap-3 text-xs text-amber-100">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                You have only collected {discoveredEvidenceIds.length} clues. Collect at least 6 clues and detect a contradiction before filing your Final Accusation—or risk a False Accusation ending.
              </div>
            </div>
          )}

          {/* 1. Suspect */}
          <div>
            <label className="block text-xs font-mono-tabular text-amber-300 uppercase mb-2">
              1. Identify the Culprit
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {SUSPECT_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSuspectId(id)}
                  className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                    suspectId === id
                      ? 'bg-red-900/50 border-amber-400 text-[#f5ead6]'
                      : 'bg-[#17141e] border-amber-200/15 text-stone-300 hover:bg-[#211c2b]'
                  }`}
                >
                  <div className="font-semibold text-sm">{SUSPECTS[id].name}</div>
                  <div className="text-[11px] text-stone-400">{SUSPECTS[id].role}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Supporting Evidence */}
          <div>
            <label className="block text-xs font-mono-tabular text-amber-300 uppercase mb-2">
              2. Select Up to 4 Supporting Clues ({supportingEvidenceIds.length}/4 selected)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
              {discoveredItems.map((ev) => {
                const picked = supportingEvidenceIds.includes(ev.id);
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => toggleEvidence(ev.id)}
                    className={`p-2.5 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                      picked
                        ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                        : 'bg-[#17141e] border-amber-200/10 text-stone-300 hover:bg-[#201c29]'
                    }`}
                  >
                    <span className="font-mono-tabular text-amber-400">#{ev.code}</span> {ev.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Motive */}
          <div>
            <label className="block text-xs font-mono-tabular text-amber-300 uppercase mb-2">
              3. Primary Motive
            </label>
            <div className="space-y-2">
              {ACCUSATION_MOTIVES.map((m) => {
                const lockedHidden =
                  'requiresFullInvestigation' in m &&
                  m.requiresFullInvestigation &&
                  !unlockedHiddenTruthOption;
                return (
                  <button
                    key={m.id}
                    type="button"
                    disabled={lockedHidden}
                    onClick={() => setMotiveId(m.id)}
                    className={`w-full p-3 rounded-lg border text-left text-xs transition-colors ${
                      lockedHidden
                        ? 'bg-[#110f16] border-stone-800 text-stone-500 cursor-not-allowed'
                        : motiveId === m.id
                          ? 'bg-red-900/40 border-amber-400 text-[#f5ead6] cursor-pointer'
                          : 'bg-[#17141e] border-amber-200/15 text-stone-300 hover:bg-[#201c29] cursor-pointer'
                    }`}
                  >
                    {m.label}
                    {lockedHidden && ' (Requires all 14 clues, 4 contradictions, & 4 reconstructed memories)'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Method */}
          <div>
            <label className="block text-xs font-mono-tabular text-amber-300 uppercase mb-2">
              4. Method Used to Bypass Security
            </label>
            <div className="space-y-2">
              {ACCUSATION_METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethodId(m.id)}
                  className={`w-full p-3 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                    methodId === m.id
                      ? 'bg-red-900/40 border-amber-400 text-[#f5ead6]'
                      : 'bg-[#17141e] border-amber-200/15 text-stone-300 hover:bg-[#201c29]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* 5. Brief Explanation */}
          <div>
            <label className="block text-xs font-mono-tabular text-amber-300 uppercase mb-2">
              5. Detective Case Summary (Optional)
            </label>
            <textarea
              rows={2}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Summarize how the culprit staged the theft and disabled the cameras..."
              className="w-full bg-[#0c0a10] border border-amber-200/20 rounded-lg px-3.5 py-2.5 text-sm text-[#f5ead6] placeholder:text-stone-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-amber-200/15">
            <button
              type="button"
              onClick={() => setActiveModal('none')}
              className="px-4 py-2.5 rounded-lg bg-[#1d1925] hover:bg-[#2a2436] text-xs font-medium text-stone-300 cursor-pointer"
            >
              Keep Investigating
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-lg bg-red-800 hover:bg-red-700 text-sm font-semibold text-[#f5ead6] cursor-pointer"
            >
              Submit Accusation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
