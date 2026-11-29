import React, { useState } from 'react';
import { X, Terminal, Send, MapPin } from 'lucide-react';
import { EVIDENCE_ITEMS, ROOMS } from '../data/mysteryCanonical';
import type { EchoResponse } from '../data/scriptedAI';
import { useGameStore } from '../store/gameStore';

const QUICK_PROMPTS = [
  'Analyze my collected evidence so far.',
  'Are there any contradictions ready to expose?',
  'Which location should I investigate next?',
  'Help me reconstruct the 5:00 PM – 5:47 PM timeline.',
];

export const EchoModal: React.FC = () => {
  const echoHistory = useGameStore((s) => s.echoHistory);
  const discoveredEvidenceIds = useGameStore((s) => s.discoveredEvidenceIds);
  const detectedContradictionIds = useGameStore((s) => s.detectedContradictionIds);
  const visitedRooms = useGameStore((s) => s.visitedRooms);

  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const addEchoMessages = useGameStore((s) => s.addEchoMessages);
  const moveToRoom = useGameStore((s) => s.moveToRoom);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const askEcho = async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed || loading) return;
    setLoading(true);

    try {
      const res = await fetch('/api/echo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          discoveredEvidenceIds,
          detectedContradictionIds,
          visitedRooms,
        }),
      });
      const data = (await res.json()) as EchoResponse;

      addEchoMessages(
        { id: `p_${Date.now()}`, role: 'player', text: trimmed },
        {
          id: `e_${Date.now() + 1}`,
          role: 'echo',
          text: data.analysis,
          suggestedRoomId: data.suggestedRoomId,
          referencedEvidenceIds: data.referencedEvidenceIds,
          potentialContradictions: data.potentialContradictions,
          source: data.source,
        },
      );
      setInput('');
    } catch {
      addEchoMessages(
        { id: `p_${Date.now()}`, role: 'player', text: trimmed },
        {
          id: `e_${Date.now() + 1}`,
          role: 'echo',
          text: 'ECHO link experienced interference. Review your collected clues in the Notebook or check unvisited rooms.',
        },
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 bg-black/80 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl h-[82vh] bg-[#0e0d12] border border-amber-400/35 rounded-xl flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-amber-400/20 bg-[#141218]">
          <div className="flex items-center gap-2.5">
            <Terminal className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-display text-lg font-bold text-amber-100">
                ECHO Detective Assistant
              </h2>
              <p className="text-xs font-mono-tabular text-amber-400/80">
                Forensic Pattern Engine · Clues Verified: {discoveredEvidenceIds.length}/{EVIDENCE_ITEMS.length}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal('none')}
            aria-label="Close ECHO"
            className="p-2 rounded-lg bg-[#1d1925] hover:bg-[#2a2436] text-stone-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 font-mono-tabular text-sm">
          {echoHistory.map((msg) => (
            <div
              key={msg.id}
              className={`p-4 rounded-lg border ${
                msg.role === 'player'
                  ? 'bg-[#1c1722] border-amber-200/15 text-[#f5ead6] ml-8'
                  : 'bg-[#131218] border-amber-400/30 text-amber-100 mr-4'
              }`}
            >
              <div className="text-[11px] uppercase tracking-wider text-amber-400 mb-1.5">
                {msg.role === 'player' ? 'Detective Query' : 'ECHO Analysis'}
              </div>
              <p className="leading-relaxed font-sans text-sm text-[#f5ead6]">{msg.text}</p>

              {msg.potentialContradictions && msg.potentialContradictions.length > 0 && (
                <div className="mt-3 p-2.5 rounded bg-red-950/35 border border-red-500/30 text-xs text-red-200 font-sans">
                  {msg.potentialContradictions.map((c, i) => (
                    <div key={i}>{c}</div>
                  ))}
                </div>
              )}

              {msg.referencedEvidenceIds && msg.referencedEvidenceIds.length > 0 && (
                <div className="mt-2.5 text-xs text-stone-400">
                  Cited clues:{' '}
                  {msg.referencedEvidenceIds
                    .map((id) => EVIDENCE_ITEMS.find((e) => e.id === id)?.name)
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              )}

              {msg.suggestedRoomId && (
                <button
                  type="button"
                  onClick={() => {
                    moveToRoom(msg.suggestedRoomId!);
                    setActiveModal('none');
                  }}
                  className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-xs text-amber-200 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Go to {ROOMS[msg.suggestedRoomId].name}</span>
                </button>
              )}
            </div>
          ))}
          {loading && (
            <div className="text-xs text-amber-400">ECHO is cross-referencing evidence...</div>
          )}
        </div>

        <div className="p-4 border-t border-amber-400/20 bg-[#141218] space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={loading}
                onClick={() => askEcho(q)}
                className="px-2.5 py-1.5 rounded bg-[#1d1a24] hover:bg-[#282433] border border-amber-200/15 text-xs text-amber-100 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              askEcho(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask ECHO to analyze clues, timeline gaps, or alibis..."
              className="flex-1 bg-[#09080b] border border-amber-400/30 rounded-lg px-4 py-2.5 text-sm text-[#f5ead6] placeholder:text-stone-500 focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-45 text-black text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <Send className="w-4 h-4" />
              <span>Analyze</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
