import React from 'react';
import { X } from 'lucide-react';
import { useGameStore } from '../store/gameStore';

export const HowToPlayModal: React.FC = () => {
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-[#121017] border border-amber-200/20 rounded-xl overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-200/15">
          <h2 className="font-display text-xl font-bold text-[#f5ead6]">How to Play</h2>
          <button
            type="button"
            onClick={() => setActiveModal('none')}
            aria-label="Close How to Play"
            className="p-1.5 rounded bg-[#1d1925] hover:bg-[#2a2436] text-stone-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm text-[#e8d5b7] leading-relaxed max-h-[75vh] overflow-y-auto">
          <div>
            <h3 className="font-semibold text-amber-300 mb-1">1. Explore the School</h3>
            <p className="text-xs text-stone-300">
              Move using <span className="font-mono-tabular text-amber-200">WASD</span> or{' '}
              <span className="font-mono-tabular text-amber-200">Arrow Keys</span> (or enable the on-screen touch pad in Settings). Walk into glowing doorways or click visited rooms on the Minimap to travel across all 6 school locations.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-amber-300 mb-1">2. Collect Clues & Link Deductions</h3>
            <p className="text-xs text-stone-300">
              Approach glowing golden markers and press{' '}
              <span className="font-mono-tabular text-amber-200">E</span> (or click them directly) to inspect objects. Open your{' '}
              <span className="text-amber-200">Notebook</span> to connect related clues and unlock forensic deductions.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-amber-300 mb-1">3. Interrogate & Expose Contradictions</h3>
            <p className="text-xs text-stone-300">
              Walk up to suspects or open the <span className="text-amber-200">Suspects</span> panel to question them in natural language. Present conflicting clues to trigger{' '}
              <span className="text-red-300 font-semibold">Contradiction Detected</span> alerts.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-amber-300 mb-1">4. Consult ECHO & Reconstruct Memories</h3>
            <p className="text-xs text-stone-300">
              Use <span className="text-amber-200">ECHO</span> to analyze collected evidence without spoilers, check the <span className="text-amber-200">Timeline</span> for gaps, and reconstruct corrupted <span className="text-amber-200">Memory Fragments</span>.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-amber-300 mb-1">5. Three Endings</h3>
            <p className="text-xs text-stone-300">
              File your Final Accusation once you have enough proof. Uncover every clue, contradiction, and memory fragment to unlock <span className="text-amber-300 font-semibold">The Hidden Truth</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
