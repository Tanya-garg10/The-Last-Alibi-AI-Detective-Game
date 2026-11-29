import React from 'react';
import {
  BookOpen,
  Users,
  Terminal,
  Clock,
  Sparkles,
  Gavel,
  SlidersHorizontal,
  AlertTriangle,
  MapPin,
  X,
} from 'lucide-react';
import {
  CONTRADICTIONS,
  EVIDENCE_ITEMS,
  ROOMS,
  ROOM_ORDER,
  SUSPECTS,
} from '../data/mysteryCanonical';
import { useGameStore } from '../store/gameStore';

export const GameHUD: React.FC = () => {
  const currentRoom = useGameStore((s) => s.currentRoom);
  const visitedRooms = useGameStore((s) => s.visitedRooms);
  const discoveredEvidenceIds = useGameStore((s) => s.discoveredEvidenceIds);
  const detectedContradictionIds = useGameStore((s) => s.detectedContradictionIds);
  const unlockedMemoryIds = useGameStore((s) => s.unlockedMemoryIds);
  const activeModal = useGameStore((s) => s.activeModal);
  const latestDiscoveryToast = useGameStore((s) => s.latestDiscoveryToast);
  const latestMemoryToast = useGameStore((s) => s.latestMemoryToast);
  const activeContradictionAlert = useGameStore((s) => s.activeContradictionAlert);

  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const moveToRoom = useGameStore((s) => s.moveToRoom);
  const clearDiscoveryToast = useGameStore((s) => s.clearDiscoveryToast);
  const clearMemoryToast = useGameStore((s) => s.clearMemoryToast);
  const clearContradictionAlert = useGameStore((s) => s.clearContradictionAlert);
  const getProgressPercent = useGameStore((s) => s.getProgressPercent);
  const getCurrentObjective = useGameStore((s) => s.getCurrentObjective);

  const progress = getProgressPercent();
  const objective = getCurrentObjective();
  const room = ROOMS[currentRoom];
  const latestClue = latestDiscoveryToast
    ? EVIDENCE_ITEMS.find((e) => e.id === latestDiscoveryToast)
    : null;
  const activeContradiction = activeContradictionAlert
    ? CONTRADICTIONS.find((c) => c.id === activeContradictionAlert)
    : null;

  const canAccuse = discoveredEvidenceIds.length >= 6;

  return (
    <>
      {/* Top HUD Bar */}
      <header className="w-full bg-[#100e14]/95 border-b border-amber-200/15 px-4 py-2.5 flex flex-wrap items-center justify-between gap-4 z-30">
        {/* Location & Objective */}
        <div className="flex items-center gap-4 min-w-0">
          <div className="flex items-center gap-2 text-amber-300 font-display font-bold text-sm md:text-base whitespace-nowrap shrink-0">
            <MapPin className="w-4 h-4 text-red-500 shrink-0" />
            <span>{room.name}</span>
          </div>
          <span className="hidden lg:inline text-stone-600" aria-hidden="true">
            ·
          </span>
          <p className="hidden lg:block text-xs text-stone-300 truncate max-w-md">{objective}</p>
        </div>

        {/* Metrics & Action Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto">
          <div className="hidden sm:flex items-center gap-3 pr-2 text-xs font-mono-tabular text-stone-300 whitespace-nowrap shrink-0">
            <span>
              Clues {discoveredEvidenceIds.length}/{EVIDENCE_ITEMS.length}
            </span>
            <span className="text-stone-600">·</span>
            <span>Progress {progress}%</span>
          </div>

          <button
            type="button"
            onClick={() => setActiveModal(activeModal === 'notebook' ? 'none' : 'notebook')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              activeModal === 'notebook'
                ? 'bg-amber-500 text-black border-amber-400'
                : 'bg-[#1a1621] hover:bg-[#25202e] text-[#f5ead6] border-amber-200/15'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Notebook</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModal(activeModal === 'suspects' ? 'none' : 'suspects')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              activeModal === 'suspects'
                ? 'bg-amber-500 text-black border-amber-400'
                : 'bg-[#1a1621] hover:bg-[#25202e] text-[#f5ead6] border-amber-200/15'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Suspects</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModal(activeModal === 'echo' ? 'none' : 'echo')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              activeModal === 'echo'
                ? 'bg-amber-500 text-black border-amber-400'
                : 'bg-[#1a1621] hover:bg-[#25202e] text-amber-200 border-amber-400/25'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>ECHO</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModal(activeModal === 'timeline' ? 'none' : 'timeline')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              activeModal === 'timeline'
                ? 'bg-amber-500 text-black border-amber-400'
                : 'bg-[#1a1621] hover:bg-[#25202e] text-[#f5ead6] border-amber-200/15'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Timeline</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModal(activeModal === 'memories' ? 'none' : 'memories')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              activeModal === 'memories'
                ? 'bg-amber-500 text-black border-amber-400'
                : 'bg-[#1a1621] hover:bg-[#25202e] text-[#f5ead6] border-amber-200/15'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Memories ({unlockedMemoryIds.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('accusation')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              canAccuse
                ? 'bg-red-800 hover:bg-red-700 text-amber-100 border-red-500/50'
                : 'bg-[#191419] hover:bg-[#241b22] text-stone-400 border-stone-700/60'
            }`}
          >
            <Gavel className="w-3.5 h-3.5" />
            <span>Accuse</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('settings')}
            aria-label="Settings"
            className="p-1.5 rounded bg-[#1a1621] hover:bg-[#25202e] text-stone-300 border border-amber-200/15 cursor-pointer shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Minimap Widget (Top-Right inside Game Canvas) */}
      {activeModal === 'none' && (
        <aside
          aria-label="School Minimap"
          className="hidden md:block absolute top-16 right-4 z-20 w-52 bg-[#110f16]/90 border border-amber-200/20 rounded-lg p-3 shadow-xl"
        >
          <div className="flex items-center justify-between text-[11px] font-mono-tabular text-stone-400 mb-2">
            <span>SCHOOL MAP</span>
            <span>{visitedRooms.length}/6</span>
          </div>
          <div className="relative w-full h-36 bg-[#09080b] border border-amber-200/10 rounded">
            {ROOM_ORDER.map((rId) => {
              const r = ROOMS[rId];
              const isCurrent = rId === currentRoom;
              const isVisited = visitedRooms.includes(rId);
              const remainingClues = EVIDENCE_ITEMS.filter(
                (e) => e.roomId === rId && !discoveredEvidenceIds.includes(e.id),
              ).length;

              return (
                <button
                  key={rId}
                  type="button"
                  disabled={!isVisited}
                  onClick={() => {
                    if (isVisited && !isCurrent) moveToRoom(rId);
                  }}
                  title={isVisited ? `Jump to ${r.name}` : 'Unvisited Location'}
                  style={{
                    left: `${r.minimapPos.x}%`,
                    top: `${r.minimapPos.y}%`,
                    width: `${r.minimapPos.w}%`,
                    height: `${r.minimapPos.h}%`,
                  }}
                  className={`absolute rounded text-[8px] font-mono-tabular leading-tight flex flex-col items-center justify-center p-0.5 transition-colors border ${
                    isCurrent
                      ? 'bg-red-800/80 border-amber-400 text-amber-100 font-bold'
                      : isVisited
                        ? 'bg-[#211c28] hover:bg-[#2c2536] border-amber-200/25 text-stone-300 cursor-pointer'
                        : 'bg-[#121016] border-stone-800 text-stone-600 cursor-not-allowed'
                  }`}
                >
                  <span className="truncate max-w-full">{r.shortName}</span>
                  {isVisited && remainingClues > 0 && (
                    <span className="text-[8px] text-amber-400">{remainingClues}*</span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="mt-2 text-[10px] font-mono-tabular text-stone-400 flex justify-between">
            <span>Contradictions: {detectedContradictionIds.length}/4</span>
            <span>* = clues</span>
          </div>
        </aside>
      )}

      {/* Newly Discovered Clue Toast */}
      {latestClue && (
        <div className="absolute top-16 left-4 z-30 max-w-sm bg-[#15121a]/95 border border-amber-400/50 rounded-lg p-4 shadow-2xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-mono-tabular text-amber-400 uppercase tracking-wider mb-1">
                Evidence Collected · #{latestClue.code}
              </div>
              <h4 className="font-display font-bold text-sm text-[#f5ead6] mb-1">
                {latestClue.name}
              </h4>
              <p className="text-xs text-stone-300 leading-relaxed mb-2">
                {latestClue.description}
              </p>
              <button
                type="button"
                onClick={() => {
                  clearDiscoveryToast();
                  setActiveModal('notebook');
                }}
                className="text-xs font-semibold text-amber-300 hover:text-amber-200 cursor-pointer"
              >
                Open in Notebook →
              </button>
            </div>
            <button
              type="button"
              onClick={clearDiscoveryToast}
              aria-label="Close clue notification"
              className="text-stone-400 hover:text-stone-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Memory Fragment Unlocked Toast */}
      {latestMemoryToast && (
        <div className="absolute bottom-20 right-4 z-30 max-w-xs bg-[#17111b]/95 border border-red-500/50 rounded-lg p-3.5 shadow-2xl">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-mono-tabular text-red-400 uppercase tracking-wider">
                Memory Fragment Unlocked
              </div>
              <div className="text-xs font-semibold text-[#f5ead6] mt-0.5">{latestMemoryToast}</div>
              <button
                type="button"
                onClick={() => {
                  clearMemoryToast();
                  setActiveModal('memories');
                }}
                className="text-xs text-amber-300 hover:text-amber-200 mt-1.5 cursor-pointer"
              >
                View Flashback →
              </button>
            </div>
            <button
              type="button"
              onClick={clearMemoryToast}
              className="text-stone-400 hover:text-stone-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* CONTRADICTION DETECTED Overlay */}
      {activeContradiction && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#160f13] border-2 border-red-600 rounded-xl p-6 shadow-2xl">
            <div className="flex items-center gap-2 text-red-400 font-mono-tabular text-xs font-bold uppercase tracking-widest mb-2">
              <AlertTriangle className="w-4 h-4" />
              <span>Contradiction Detected</span>
            </div>
            <h3 className="font-display text-2xl font-bold text-[#f5ead6] mb-3">
              {activeContradiction.title}
            </h3>

            <div className="space-y-3 text-sm mb-5">
              <div className="p-3 bg-[#1f161b] border border-red-500/25 rounded-lg">
                <div className="text-xs font-mono-tabular text-red-300 mb-1">
                  Conflicting Statement · {SUSPECTS[activeContradiction.suspectId].name}
                </div>
                <p className="text-[#f5ead6] italic">“{activeContradiction.suspectStatement}”</p>
              </div>

              <div className="p-3 bg-[#18151d] border border-amber-400/25 rounded-lg">
                <div className="text-xs font-mono-tabular text-amber-300 mb-1">
                  Supporting Evidence & Forensic Explanation
                </div>
                <p className="text-stone-200 leading-relaxed">{activeContradiction.explanation}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={clearContradictionAlert}
              className="w-full py-2.5 rounded-lg bg-red-800 hover:bg-red-700 text-[#f5ead6] font-semibold text-sm transition-colors cursor-pointer"
            >
              Record Contradiction
            </button>
          </div>
        </div>
      )}
    </>
  );
};
