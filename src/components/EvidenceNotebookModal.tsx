import React, { useState } from 'react';
import { X, Link2, CheckCircle2 } from 'lucide-react';
import {
  DEDUCTIONS,
  EVIDENCE_ITEMS,
  ROOMS,
  SUSPECTS,
  type EvidenceCategory,
} from '../data/mysteryCanonical';
import { useGameStore } from '../store/gameStore';

const CATEGORIES: Array<'All' | EvidenceCategory> = [
  'All',
  'Physical',
  'Security',
  'Digital',
  'Document',
];

export const EvidenceNotebookModal: React.FC = () => {
  const discoveredIds = useGameStore((s) => s.discoveredEvidenceIds);
  const unlockedDeductionIds = useGameStore((s) => s.unlockedDeductionIds);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const attemptDeduction = useGameStore((s) => s.attemptDeduction);

  const [filter, setFilter] = useState<'All' | EvidenceCategory>('All');
  const [selectedId, setSelectedId] = useState<string | null>(discoveredIds[0] ?? null);
  const [linkA, setLinkA] = useState<string>('');
  const [linkB, setLinkB] = useState<string>('');
  const [linkFeedback, setLinkFeedback] = useState<{ success: boolean; title?: string; message: string } | null>(null);

  const discoveredItems = EVIDENCE_ITEMS.filter((e) => discoveredIds.includes(e.id));
  const filteredItems =
    filter === 'All'
      ? discoveredItems
      : discoveredItems.filter((e) => e.category === filter);

  const selected = EVIDENCE_ITEMS.find((e) => e.id === selectedId) ?? filteredItems[0] ?? null;

  const handleAnalyzeLink = () => {
    if (!linkA || !linkB) {
      setLinkFeedback({ success: false, message: 'Choose two clues to test a connection.' });
      return;
    }
    const res = attemptDeduction(linkA, linkB);
    setLinkFeedback(res);
  };

  return (
    <div className="fixed inset-0 z-40 bg-black/80 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl max-h-[88vh] bg-[#121017] border border-amber-200/20 rounded-xl flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-amber-200/15">
          <div>
            <h2 className="font-display text-xl font-bold text-[#f5ead6]">
              Evidence Notebook
            </h2>
            <p className="text-xs font-mono-tabular text-stone-400">
              {discoveredItems.length} of {EVIDENCE_ITEMS.length} clues logged · {unlockedDeductionIds.length} of {DEDUCTIONS.length} deductions unlocked
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal('none')}
            aria-label="Close Notebook"
            className="p-2 rounded-lg bg-[#1d1925] hover:bg-[#2a2436] text-stone-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-amber-200/10">
          {/* Left Column: Clue List */}
          <div className="lg:col-span-5 p-4 flex flex-col gap-3">
            <div className="flex flex-wrap gap-1 p-1 bg-[#191620] rounded-lg">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`px-2.5 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    filter === cat
                      ? 'bg-amber-500 text-black font-semibold'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {filteredItems.length === 0 ? (
              <div className="p-6 text-center text-sm text-stone-400 bg-[#17141d] rounded-lg border border-amber-200/10">
                No clues collected in this category yet. Explore the rooms and press E near glowing hotspots.
              </div>
            ) : (
              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {filteredItems.map((ev) => {
                  const isActive = selected?.id === ev.id;
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => setSelectedId(ev.id)}
                      className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#231d2b] border-amber-400/60'
                          : 'bg-[#17141e] hover:bg-[#1e1a27] border-amber-200/10'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-semibold text-sm text-[#f5ead6] truncate">
                          #{ev.code} {ev.name}
                        </span>
                        <span className="text-[11px] font-mono-tabular text-amber-400 shrink-0">
                          {ev.timestamp}
                        </span>
                      </div>
                      <div className="text-xs text-stone-400 font-mono-tabular">
                        {ROOMS[ev.roomId].shortName} · {ev.category} · {ev.reliability}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Detail Inspector & Deduction Linker */}
          <div className="lg:col-span-7 p-5 flex flex-col gap-6">
            {selected ? (
              <div className="space-y-3">
                <div className="text-xs font-mono-tabular text-amber-400">
                  Evidence #{selected.code} · {selected.category} · {selected.timestamp} · {ROOMS[selected.roomId].name}
                </div>
                <h3 className="font-display text-2xl font-bold text-[#f5ead6]">{selected.name}</h3>
                <p className="text-sm text-[#e8d5b7] leading-relaxed">{selected.description}</p>
                <div className="p-3.5 rounded-lg bg-[#191621] border border-amber-200/10 text-xs text-stone-300 leading-relaxed">
                  <div className="font-semibold text-amber-300 mb-1">Forensic Notes</div>
                  {selected.detailedNotes}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-[#17141e] border border-amber-200/10">
                    <span className="text-stone-400">Related Suspect: </span>
                    <span className="text-[#f5ead6] font-medium">
                      {selected.relatedSuspect === 'multiple'
                        ? 'Multiple / Unknown'
                        : SUSPECTS[selected.relatedSuspect].name}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#17141e] border border-amber-200/10">
                    <span className="text-stone-400">Reliability: </span>
                    <span className="text-amber-300 font-medium">{selected.reliability}</span>
                  </div>
                </div>
                <div className="text-xs text-stone-300">
                  <span className="text-red-400 font-semibold">Case Significance: </span>
                  {selected.significance}
                </div>
              </div>
            ) : (
              <div className="text-sm text-stone-400">
                Inspect clues around the school to populate your evidence log.
              </div>
            )}

            {/* Connect Evidence to Unlock Deductions */}
            <div className="pt-4 border-t border-amber-200/15 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-200">
                <Link2 className="w-4 h-4 text-amber-400" />
                <span>Connect Related Evidence</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-center">
                <select
                  value={linkA}
                  onChange={(e) => setLinkA(e.target.value)}
                  className="sm:col-span-2 bg-[#1a1622] border border-amber-200/20 rounded px-2.5 py-2 text-xs text-[#f5ead6]"
                >
                  <option value="">Select First Clue...</option>
                  {discoveredItems.map((e) => (
                    <option key={e.id} value={e.id}>
                      #{e.code} {e.name}
                    </option>
                  ))}
                </select>

                <select
                  value={linkB}
                  onChange={(e) => setLinkB(e.target.value)}
                  className="sm:col-span-2 bg-[#1a1622] border border-amber-200/20 rounded px-2.5 py-2 text-xs text-[#f5ead6]"
                >
                  <option value="">Select Second Clue...</option>
                  {discoveredItems.map((e) => (
                    <option key={e.id} value={e.id}>
                      #{e.code} {e.name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={handleAnalyzeLink}
                  className="px-3 py-2 rounded bg-red-800 hover:bg-red-700 text-xs font-semibold text-[#f5ead6] cursor-pointer whitespace-nowrap"
                >
                  Link Clues
                </button>
              </div>

              {linkFeedback && (
                <div
                  className={`p-3 rounded-lg text-xs border ${
                    linkFeedback.success
                      ? 'bg-amber-950/35 border-amber-400/40 text-amber-100'
                      : 'bg-[#1a151d] border-stone-700 text-stone-300'
                  }`}
                >
                  {linkFeedback.title && (
                    <div className="font-bold text-amber-300 mb-0.5">{linkFeedback.title}</div>
                  )}
                  {linkFeedback.message}
                </div>
              )}

              {unlockedDeductionIds.length > 0 && (
                <div className="space-y-2 pt-1">
                  <div className="text-xs font-mono-tabular text-stone-400 uppercase">
                    Unlocked Deductions
                  </div>
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {DEDUCTIONS.filter((d) => unlockedDeductionIds.includes(d.id)).map((d) => (
                      <div
                        key={d.id}
                        className="p-2.5 rounded bg-[#181520] border border-amber-400/25 text-xs"
                      >
                        <div className="flex items-center gap-1.5 font-semibold text-amber-300 mb-0.5">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{d.title}</span>
                        </div>
                        <p className="text-stone-300">{d.summary}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
