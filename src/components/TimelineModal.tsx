import React, { useState } from 'react';
import { X, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  CONTRADICTIONS,
  EVIDENCE_ITEMS,
  ROOMS,
  SUSPECTS,
  TIMELINE_EVENTS,
  type SuspectId,
} from '../data/mysteryCanonical';
import { useGameStore } from '../store/gameStore';

export const TimelineModal: React.FC = () => {
  const discoveredEvidenceIds = useGameStore((s) => s.discoveredEvidenceIds);
  const detectedContradictionIds = useGameStore((s) => s.detectedContradictionIds);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const triggerContradictionById = useGameStore((s) => s.triggerContradictionById);

  const [suspectFilter, setSuspectFilter] = useState<'all' | SuspectId>('all');
  const discoveredSet = new Set(discoveredEvidenceIds);

  const filteredEvents = TIMELINE_EVENTS.filter((ev) =>
    suspectFilter === 'all' ? true : ev.involvedSuspects.includes(suspectFilter),
  );

  const readyContradictions = CONTRADICTIONS.filter((c) =>
    c.requiredEvidenceIds.every((id) => discoveredSet.has(id)),
  );

  return (
    <div className="fixed inset-0 z-40 bg-black/80 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl max-h-[88vh] bg-[#121017] border border-amber-200/20 rounded-xl flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-amber-200/15">
          <div className="flex items-center gap-2.5">
            <Clock className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-display text-xl font-bold text-[#f5ead6]">
                Investigation Timeline
              </h2>
              <p className="text-xs font-mono-tabular text-stone-400">
                Friday 4:40 PM – 5:50 PM · Compare alibis and detect timeline contradictions
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal('none')}
            aria-label="Close Timeline"
            className="p-2 rounded-lg bg-[#1d1925] hover:bg-[#2a2436] text-stone-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Suspect Filter Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1 p-1 bg-[#1a1722] rounded-lg">
              <button
                type="button"
                onClick={() => setSuspectFilter('all')}
                className={`px-3 py-1.5 rounded text-xs font-medium cursor-pointer ${
                  suspectFilter === 'all'
                    ? 'bg-amber-500 text-black font-semibold'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                All Events
              </button>
              {(['alex', 'sarah', 'ryan', 'emma'] as SuspectId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSuspectFilter(id)}
                  className={`px-3 py-1.5 rounded text-xs font-medium cursor-pointer ${
                    suspectFilter === id
                      ? 'bg-amber-500 text-black font-semibold'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  {SUSPECTS[id].name}
                </button>
              ))}
            </div>

            <div className="text-xs font-mono-tabular text-stone-400">
              Contradictions Verified: {detectedContradictionIds.length} / {CONTRADICTIONS.length}
            </div>
          </div>

          {/* Chronological List */}
          <div className="space-y-3">
            {filteredEvents.map((ev) => {
              const unlocked =
                ev.isAnchorEvent || ev.requiredEvidenceIds.some((id) => discoveredSet.has(id));
              const fullyVerified = ev.requiredEvidenceIds.every((id) => discoveredSet.has(id));

              return (
                <div
                  key={ev.id}
                  className={`p-4 rounded-xl border transition-colors ${
                    fullyVerified
                      ? 'bg-[#1a1722] border-amber-400/35'
                      : unlocked
                        ? 'bg-[#16131c] border-amber-200/15'
                        : 'bg-[#100e14] border-stone-800/80'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-3">
                      <span className="font-mono-tabular text-sm font-bold text-amber-400">
                        {ev.time}
                      </span>
                      <h3 className="font-display font-bold text-base text-[#f5ead6]">
                        {ev.title}
                      </h3>
                    </div>
                    <span className="text-xs font-mono-tabular text-stone-400">
                      {ROOMS[ev.roomId].name} · {fullyVerified ? 'Verified' : unlocked ? 'Partial Log' : 'Gap Unresolved'}
                    </span>
                  </div>

                  {unlocked ? (
                    <>
                      <p className="text-sm text-[#e8d5b7] leading-relaxed">
                        {fullyVerified
                          ? ev.summary
                          : ev.isAnchorEvent
                            ? `Initial police log recorded "${ev.title}". Collect matching forensic records in ${ROOMS[ev.roomId].name} to verify what actually occurred.`
                            : ev.summary}
                      </p>
                      {!fullyVerified && ev.gapNote && (
                        <div className="mt-2 text-xs text-red-400 font-mono-tabular">
                          Investigation Gap: {ev.gapNote}
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-xs text-stone-500 font-mono-tabular">
                      Missing record — inspect {ROOMS[ev.roomId].name} to reconstruct this timestamp.
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Deterministic Contradiction Engine Panel */}
          <div className="pt-4 border-t border-amber-200/15">
            <h3 className="font-display text-lg font-bold text-[#f5ead6] mb-3">
              Alibi Contradiction Analyzer
            </h3>
            {readyContradictions.length === 0 ? (
              <p className="text-xs text-stone-400">
                Collect paired evidence items (e.g., Access-Card History + Terminal Login History, or Power Report + CCTV Log) to run deterministic contradiction checks.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {readyContradictions.map((c) => {
                  const detected = detectedContradictionIds.includes(c.id);
                  return (
                    <div
                      key={c.id}
                      className={`p-3.5 rounded-lg border ${
                        detected
                          ? 'bg-red-950/30 border-red-500/40'
                          : 'bg-[#191522] border-amber-400/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-sm font-semibold text-[#f5ead6]">{c.title}</span>
                        {detected ? (
                          <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                        )}
                      </div>
                      <div className="text-xs text-stone-400 mb-2">
                        Suspect: {SUSPECTS[c.suspectId].name} · Proof:{' '}
                        {c.requiredEvidenceIds
                          .map((id) => EVIDENCE_ITEMS.find((e) => e.id === id)?.name)
                          .join(' + ')}
                      </div>
                      <button
                        type="button"
                        onClick={() => triggerContradictionById(c.id)}
                        className="px-3 py-1.5 rounded bg-red-800 hover:bg-red-700 text-xs font-semibold text-[#f5ead6] cursor-pointer"
                      >
                        {detected ? 'Inspect Contradiction' : 'Run Contradiction Check'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
