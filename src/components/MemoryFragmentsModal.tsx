import React, { useState } from 'react';
import { X, Sparkles, Lock, CheckCircle2, ChevronRight } from 'lucide-react';
import { EVIDENCE_ITEMS, MEMORY_FRAGMENTS, type MemoryFrame } from '../data/mysteryCanonical';
import { useGameStore } from '../store/gameStore';

const FrameSceneArt: React.FC<{ frame: MemoryFrame }> = ({ frame }) => {
  const palette =
    frame.visualTag === 'lab_glow'
      ? 'from-red-950 via-[#160e16] to-amber-950/60'
      : frame.visualTag === 'breaker_spark'
        ? 'from-amber-950/70 via-[#121218] to-red-950/60'
        : frame.visualTag === 'rooftop_rain'
          ? 'from-slate-900 via-[#0d121d] to-amber-950/40'
          : 'from-[#1b1419] via-[#0e0c12] to-red-950/50';

  return (
    <div
      className={`relative w-full h-44 rounded-lg bg-gradient-to-br ${palette} border ${
        frame.isCorrupted ? 'border-red-500/60' : 'border-amber-400/35'
      } overflow-hidden flex flex-col justify-between p-4`}
    >
      {/* Subtle pixel-art geometric silhouette illustration */}
      <svg
        viewBox="0 0 320 120"
        className="absolute inset-0 w-full h-full opacity-35 pixelated"
        aria-hidden="true"
      >
        <rect x="0" y="96" width="320" height="24" fill="#09080b" />
        <rect x="30" y="28" width="52" height="68" fill="#1f1b24" />
        <rect x="135" y="42" width="44" height="54" fill="#2b1920" />
        <circle cx="157" cy="34" r="10" fill="#d97706" />
        <rect x="220" y="22" width="72" height="44" fill="#111827" stroke="#f59e0b" strokeWidth="2" />
        {frame.isCorrupted && (
          <>
            <rect x="0" y="34" width="320" height="5" fill="#dc2626" opacity="0.6" />
            <rect x="0" y="68" width="320" height="3" fill="#fbbf24" opacity="0.5" />
          </>
        )}
      </svg>

      <div className="relative z-10 flex items-center justify-between text-xs font-mono-tabular">
        <span className="text-amber-300 font-bold">{frame.timeLabel}</span>
        <span className={frame.isCorrupted ? 'text-red-400 font-bold' : 'text-stone-300'}>
          {frame.isCorrupted ? 'CORRUPTED MEMORY' : 'PLAYBACK VERIFIED'}
        </span>
      </div>

      <div className="relative z-10">
        <div className="font-display font-bold text-base text-[#f5ead6] mb-1">
          {frame.caption}
        </div>
        <p className="text-xs text-[#e8d5b7] leading-relaxed">{frame.detail}</p>
      </div>
    </div>
  );
};

export const MemoryFragmentsModal: React.FC = () => {
  const unlockedMemoryIds = useGameStore((s) => s.unlockedMemoryIds);
  const reconstructedMemoryIds = useGameStore((s) => s.reconstructedMemoryIds);
  const discoveredEvidenceIds = useGameStore((s) => s.discoveredEvidenceIds);
  const reconstructMemory = useGameStore((s) => s.reconstructMemory);
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  const [activeId, setActiveId] = useState<string>(
    unlockedMemoryIds[0] ?? MEMORY_FRAGMENTS[0].id,
  );
  const [frameIndex, setFrameIndex] = useState(0);

  const activeFragment = MEMORY_FRAGMENTS.find((m) => m.id === activeId) ?? MEMORY_FRAGMENTS[0];
  const isUnlocked = unlockedMemoryIds.includes(activeFragment.id);
  const isReconstructed = reconstructedMemoryIds.includes(activeFragment.id);
  const canReconstruct = discoveredEvidenceIds.includes(activeFragment.reconstructEvidenceId);

  const triggerClue = EVIDENCE_ITEMS.find((e) => e.id === activeFragment.triggerEvidenceId);
  const pairClue = EVIDENCE_ITEMS.find((e) => e.id === activeFragment.reconstructEvidenceId);

  const frames: MemoryFrame[] = isReconstructed
    ? [activeFragment.partialFrames[0], activeFragment.reconstructedFrame]
    : activeFragment.partialFrames;

  const shownFrame = frames[Math.min(frameIndex, frames.length - 1)];

  return (
    <div className="fixed inset-0 z-40 bg-black/85 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl max-h-[88vh] bg-[#121017] border border-amber-200/20 rounded-xl flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-200/15">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-display text-xl font-bold text-[#f5ead6]">Memory Fragments</h2>
              <p className="text-xs font-mono-tabular text-stone-400">
                Unlocked {unlockedMemoryIds.length}/{MEMORY_FRAGMENTS.length} · Reconstructed{' '}
                {reconstructedMemoryIds.length}/{MEMORY_FRAGMENTS.length}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal('none')}
            aria-label="Close Memory Fragments"
            className="p-2 rounded-lg bg-[#1d1925] hover:bg-[#2a2436] text-stone-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-amber-200/10">
          {/* Fragment List */}
          <div className="md:col-span-5 p-4 space-y-2.5">
            {MEMORY_FRAGMENTS.map((frag) => {
              const unlocked = unlockedMemoryIds.includes(frag.id);
              const reconstructed = reconstructedMemoryIds.includes(frag.id);
              const selected = frag.id === activeFragment.id;

              return (
                <button
                  key={frag.id}
                  type="button"
                  onClick={() => {
                    setActiveId(frag.id);
                    setFrameIndex(0);
                  }}
                  className={`w-full text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#231d2b] border-amber-400/60'
                      : 'bg-[#17141e] hover:bg-[#1e1a27] border-amber-200/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-semibold text-sm text-[#f5ead6]">{frag.title}</span>
                    {reconstructed ? (
                      <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                    ) : !unlocked ? (
                      <Lock className="w-4 h-4 text-stone-500 shrink-0" />
                    ) : null}
                  </div>
                  <div className="text-xs font-mono-tabular text-stone-400">
                    {reconstructed
                      ? 'Complete Flashback Reconstructed'
                      : unlocked
                        ? 'Partial Signal · Missing Frame'
                        : 'Locked'}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Flashback Viewer */}
          <div className="md:col-span-7 p-6 flex flex-col gap-4">
            {!isUnlocked ? (
              <div className="p-8 text-center rounded-xl bg-[#16131c] border border-amber-200/10 space-y-2">
                <Lock className="w-8 h-8 text-stone-500 mx-auto" />
                <h3 className="font-display text-lg font-bold text-[#f5ead6]">
                  Fragment Locked
                </h3>
                <p className="text-xs text-stone-400">
                  Discover <span className="text-amber-300">{triggerClue?.name}</span> while exploring the school to trigger this flashback sequence.
                </p>
              </div>
            ) : (
              <>
                <div>
                  <div className="text-xs font-mono-tabular text-amber-400 mb-1">
                    {activeFragment.subtitle}
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#f5ead6]">
                    {activeFragment.title}
                  </h3>
                </div>

                <FrameSceneArt frame={shownFrame} />

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {frames.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setFrameIndex(idx)}
                        className={`px-3 py-1.5 rounded text-xs font-mono-tabular cursor-pointer border ${
                          frameIndex === idx
                            ? 'bg-amber-500 text-black border-amber-400 font-bold'
                            : 'bg-[#1a1622] text-stone-300 border-amber-200/15'
                        }`}
                      >
                        Frame {idx + 1}
                      </button>
                    ))}
                  </div>

                  {frameIndex < frames.length - 1 && (
                    <button
                      type="button"
                      onClick={() => setFrameIndex((i) => i + 1)}
                      className="flex items-center gap-1 text-xs font-semibold text-amber-300 hover:text-amber-200 cursor-pointer"
                    >
                      <span>Step Forward</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {isReconstructed ? (
                  <div className="p-4 rounded-lg bg-amber-950/30 border border-amber-400/35 text-sm text-amber-100">
                    <div className="text-xs font-mono-tabular text-amber-300 uppercase mb-1">
                      Reconstructed Truth
                    </div>
                    {activeFragment.revelation}
                  </div>
                ) : (
                  <div className="p-4 rounded-lg bg-[#191520] border border-red-500/30 space-y-3">
                    <div className="text-xs text-stone-300">
                      Part of this memory is missing. Pair with{' '}
                      <span className="text-amber-300 font-semibold">{pairClue?.name}</span> to
                      reconstruct the complete flashback.
                    </div>
                    <button
                      type="button"
                      disabled={!canReconstruct}
                      onClick={() => {
                        reconstructMemory(activeFragment.id);
                        setFrameIndex(1);
                      }}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                        canReconstruct
                          ? 'bg-red-800 hover:bg-red-700 text-[#f5ead6] cursor-pointer'
                          : 'bg-[#141118] text-stone-500 border border-stone-800 cursor-not-allowed'
                      }`}
                    >
                      {canReconstruct
                        ? `Reconstruct Using ${pairClue?.name}`
                        : `Find ${pairClue?.name} First`}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
