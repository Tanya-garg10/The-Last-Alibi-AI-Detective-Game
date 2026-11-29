import React from 'react';
import { X, Volume2, VolumeX, Trash2 } from 'lucide-react';
import { useGameStore } from '../store/gameStore';

export const SettingsModal: React.FC = () => {
  const settings = useGameStore((s) => s.settings);
  const screen = useGameStore((s) => s.screen);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const setScreen = useGameStore((s) => s.setScreen);
  const resetAllProgress = useGameStore((s) => s.resetAllProgress);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#121017] border border-amber-200/20 rounded-xl overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-amber-200/15">
          <h2 className="font-display text-lg font-bold text-[#f5ead6]">Settings</h2>
          <button
            type="button"
            onClick={() => setActiveModal('none')}
            aria-label="Close Settings"
            className="p-1.5 rounded bg-[#1d1925] hover:bg-[#2a2436] text-stone-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-[#e8d5b7]">Audio Output</span>
            <button
              type="button"
              onClick={() => updateSettings({ muted: !settings.muted })}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                settings.muted
                  ? 'bg-red-950/50 border-red-500/40 text-red-200'
                  : 'bg-amber-500/20 border-amber-400/40 text-amber-200'
              }`}
            >
              {settings.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{settings.muted ? 'Muted' : 'Sound On'}</span>
            </button>
          </div>

          <div className="space-y-3">
            <label className="block text-xs text-stone-300">
              <div className="flex justify-between mb-1 font-mono-tabular">
                <span>Master Volume</span>
                <span>{Math.round(settings.masterVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.masterVolume}
                onChange={(e) => updateSettings({ masterVolume: Number(e.target.value) })}
                className="w-full accent-amber-500"
              />
            </label>

            <label className="block text-xs text-stone-300">
              <div className="flex justify-between mb-1 font-mono-tabular">
                <span>Music & Rain Ambience</span>
                <span>{Math.round(settings.musicVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.musicVolume}
                onChange={(e) => updateSettings({ musicVolume: Number(e.target.value) })}
                className="w-full accent-amber-500"
              />
            </label>

            <label className="block text-xs text-stone-300">
              <div className="flex justify-between mb-1 font-mono-tabular">
                <span>Sound Effects</span>
                <span>{Math.round(settings.sfxVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.sfxVolume}
                onChange={(e) => updateSettings({ sfxVolume: Number(e.target.value) })}
                className="w-full accent-amber-500"
              />
            </label>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-amber-200/10 text-xs">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-[#e8d5b7]">On-Screen Touch D-Pad</span>
              <input
                type="checkbox"
                checked={settings.showTouchControls}
                onChange={(e) => updateSettings({ showTouchControls: e.target.checked })}
                className="accent-amber-500 w-4 h-4"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-[#e8d5b7]">Retro Terminal Scanlines</span>
              <input
                type="checkbox"
                checked={settings.crtScanlines}
                onChange={(e) => updateSettings({ crtScanlines: e.target.checked })}
                className="accent-amber-500 w-4 h-4"
              />
            </label>
          </div>

          <div className="pt-3 border-t border-amber-200/15 flex flex-wrap items-center justify-between gap-2">
            {screen === 'playing' && (
              <button
                type="button"
                onClick={() => {
                  setActiveModal('none');
                  setScreen('menu');
                }}
                className="px-3.5 py-2 rounded-lg bg-[#1d1926] hover:bg-[#282235] text-xs font-medium text-amber-100 cursor-pointer"
              >
                Save & Return to Menu
              </button>
            )}
            <button
              type="button"
              onClick={resetAllProgress}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-950/60 hover:bg-red-900/70 border border-red-500/30 text-xs font-medium text-red-200 cursor-pointer ml-auto"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset Save Data</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
