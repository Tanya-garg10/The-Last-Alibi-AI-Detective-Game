import React, { useEffect, useRef, useState } from 'react';
import { X, Send, FileCheck2, ArrowLeft } from 'lucide-react';
import { GAME_IMAGES } from '../data/assets';
import { EVIDENCE_ITEMS, SUSPECTS, type SuspectId } from '../data/mysteryCanonical';
import type { InterrogateResponse } from '../data/scriptedAI';
import { useGameStore } from '../store/gameStore';

const SUSPECT_TABS: SuspectId[] = ['alex', 'sarah', 'ryan', 'emma'];

export const InterrogationModal: React.FC = () => {
  const activeSuspectId = useGameStore((s) => s.activeSuspectId);
  const suspectHistories = useGameStore((s) => s.suspectHistories);
  const suspectMood = useGameStore((s) => s.suspectMood);
  const suspectSuspicion = useGameStore((s) => s.suspectSuspicion);
  const discoveredEvidenceIds = useGameStore((s) => s.discoveredEvidenceIds);

  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const openInterrogation = useGameStore((s) => s.openInterrogation);
  const addInterrogationExchange = useGameStore((s) => s.addInterrogationExchange);

  const [input, setInput] = useState('');
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const suspect = SUSPECTS[activeSuspectId];
  const history = suspectHistories[activeSuspectId] ?? [];
  const discoveredItems = EVIDENCE_ITEMS.filter((e) => discoveredEvidenceIds.includes(e.id));

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [history.length, activeSuspectId]);

  const sendQuestion = async (questionText: string, evidenceId?: string) => {
    const trimmed = questionText.trim();
    if ((!trimmed && !evidenceId) || loading) return;

    setLoading(true);
    setErrorMsg(null);
    const evObj = evidenceId ? EVIDENCE_ITEMS.find((e) => e.id === evidenceId) : null;
    const playerLabel = evObj
      ? `${trimmed || `Explain this evidence: ${evObj.name}.`} [Presented: #${evObj.code} ${evObj.name}]`
      : trimmed;

    try {
      const res = await fetch('/api/interrogate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          suspectId: activeSuspectId,
          message: trimmed || `Explain ${evObj?.name ?? 'this evidence'}.`,
          presentedEvidenceId: evidenceId || undefined,
          discoveredEvidenceIds,
          history,
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = (await res.json()) as InterrogateResponse;
      addInterrogationExchange(
        activeSuspectId,
        playerLabel,
        data.reply,
        data.mood,
        data.suspicionDelta,
        evidenceId || undefined,
        data.triggeredContradictionId,
      );
      setInput('');
      setSelectedEvidenceId('');
    } catch {
      setErrorMsg('Connection interrupted during interrogation. Try asking again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 bg-black/85 flex items-center justify-center p-3 md:p-6">
      <div className="w-full max-w-5xl h-[88vh] bg-[#110f16] border border-amber-200/20 rounded-xl flex flex-col overflow-hidden shadow-2xl">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-amber-200/15 bg-[#15121b]">
          <div className="flex items-center gap-3 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveModal('suspects')}
              className="flex items-center gap-1 text-xs text-stone-400 hover:text-amber-200 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Roster</span>
            </button>
            <div className="flex items-center gap-1 bg-[#0c0a10] p-1 rounded-lg">
              {SUSPECT_TABS.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => openInterrogation(id)}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    id === activeSuspectId
                      ? 'bg-red-800 text-[#f5ead6]'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  {SUSPECTS[id].name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveModal('none')}
            aria-label="Close Interrogation"
            className="p-2 rounded-lg bg-[#1d1925] hover:bg-[#2a2436] text-stone-300 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main Split View */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12">
          {/* Left Portrait & Dossier */}
          <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-amber-200/15 p-5 flex flex-col gap-4 bg-[#14111a] overflow-y-auto">
            <div className="aspect-square max-w-[220px] mx-auto w-full rounded-xl overflow-hidden border border-amber-200/20 bg-[#09080b]">
              <img
                src={GAME_IMAGES.suspects[activeSuspectId]}
                alt={suspect.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover pixelated"
              />
            </div>

            <div>
              <h3 className="font-display text-xl font-bold text-[#f5ead6]">{suspect.name}</h3>
              <div className="text-xs font-mono-tabular text-amber-400 mb-2">{suspect.role}</div>
              <div className="flex items-center justify-between text-xs font-mono-tabular text-stone-300 mb-1">
                <span>Mood: {suspectMood[activeSuspectId]}</span>
                <span>Suspicion: {suspectSuspicion[activeSuspectId]}%</span>
              </div>
              <div className="w-full h-1.5 bg-[#09080b] rounded-full overflow-hidden">
                <div
                  className="h-full bg-red-600 transition-all"
                  style={{ width: `${suspectSuspicion[activeSuspectId]}%` }}
                />
              </div>
            </div>

            <div className="p-3 rounded-lg bg-[#1a1622] border border-amber-200/10 text-xs text-stone-300">
              <div className="font-semibold text-amber-300 mb-1">Claimed Alibi</div>
              {suspect.alibi}
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-mono-tabular text-stone-400 uppercase">
                Suggested Questions
              </div>
              {suspect.suggestedQuestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={loading}
                  onClick={() => sendQuestion(q)}
                  className="w-full text-left px-3 py-2 rounded bg-[#1b1724] hover:bg-[#252030] border border-amber-200/10 text-xs text-[#e8d5b7] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Right Chat & Evidence Presentation */}
          <div className="md:col-span-8 flex flex-col min-h-0">
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4">
              {history.map((turn, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${turn.role === 'player' ? 'items-end' : 'items-start'}`}
                >
                  <div className="text-[11px] font-mono-tabular text-stone-400 mb-1">
                    {turn.role === 'player' ? 'Detective' : suspect.name}
                  </div>
                  <div
                    className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed border ${
                      turn.role === 'player'
                        ? 'bg-red-950/50 border-red-500/30 text-[#f5ead6]'
                        : 'bg-[#1a1722] border-amber-200/15 text-[#e8d5b7]'
                    }`}
                  >
                    {turn.text}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="text-xs font-mono-tabular text-amber-400">
                  {suspect.name} is considering your question...
                </div>
              )}
              {errorMsg && <div className="text-xs text-red-400">{errorMsg}</div>}
            </div>

            {/* Present Evidence + Input Composer */}
            <div className="p-4 border-t border-amber-200/15 bg-[#15121c] space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-amber-400 shrink-0" />
                <select
                  value={selectedEvidenceId}
                  onChange={(e) => setSelectedEvidenceId(e.target.value)}
                  className="flex-1 min-w-[200px] bg-[#1e1a27] border border-amber-200/20 rounded-lg px-3 py-2 text-xs text-[#f5ead6]"
                >
                  <option value="">Present Evidence (Optional)...</option>
                  {discoveredItems.map((e) => (
                    <option key={e.id} value={e.id}>
                      #{e.code} {e.name} ({e.timestamp})
                    </option>
                  ))}
                </select>
                {selectedEvidenceId && (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => sendQuestion(input || 'Explain this evidence.', selectedEvidenceId)}
                    className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Challenge With Clue
                  </button>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendQuestion(input, selectedEvidenceId || undefined);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={`Question ${suspect.name} in your own words...`}
                  className="flex-1 bg-[#0d0b11] border border-amber-200/20 rounded-lg px-4 py-2.5 text-sm text-[#f5ead6] placeholder:text-stone-500 focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  disabled={loading || (!input.trim() && !selectedEvidenceId)}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-red-800 hover:bg-red-700 disabled:opacity-45 text-sm font-semibold text-[#f5ead6] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Send className="w-4 h-4" />
                  <span>Ask</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
