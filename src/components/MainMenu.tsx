import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Play, RotateCcw, BookOpen, SlidersHorizontal } from 'lucide-react';
import { GAME_IMAGES } from '../data/assets';
import { useGameStore } from '../store/gameStore';
import { soundEngine } from '../audio/soundEngine';

export const MainMenu: React.FC = () => {
  const hasSavedGame = useGameStore((s) => s.hasSavedGame);
  const discoveredCount = useGameStore((s) => s.discoveredEvidenceIds.length);
  const startNewInvestigation = useGameStore((s) => s.startNewInvestigation);
  const continueInvestigation = useGameStore((s) => s.continueInvestigation);
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  const rainCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = rainCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const drops = Array.from({ length: 110 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      len: 12 + Math.random() * 20,
      speed: 7 + Math.random() * 6,
      alpha: 0.14 + Math.random() * 0.25,
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const d of drops) {
        ctx.strokeStyle = `rgba(186, 210, 245, ${d.alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 2.5, d.y + d.len);
        ctx.stroke();
        d.y += d.speed;
        d.x -= 1.2;
        if (d.y > canvas.height) {
          d.y = -20;
          d.x = Math.random() * (canvas.width + 80);
        }
      }
      animId = requestAnimationFrame(render);
    };
    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="relative w-full h-full min-h-screen bg-[#09080b] overflow-hidden flex items-center justify-center">
      {/* Pixel-art School at Night Backdrop */}
      <div className="absolute inset-0">
        <img
          src={GAME_IMAGES.schoolNightRain}
          alt="Academy building at night in pouring rain"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center pixelated opacity-65"
        />
        {/* Flickering Laboratory Crimson/Amber Window Glow Overlay */}
        <div
          className="absolute top-[22%] left-[28%] w-24 h-28 rounded-full bg-red-600/35 blur-2xl animate-lab-flicker pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute top-[24%] left-[29%] w-12 h-14 rounded-full bg-amber-400/30 blur-xl animate-lab-flicker pointer-events-none"
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09080b] via-[#09080b]/60 to-[#09080b]/75" />
      </div>

      {/* Live Rain Canvas */}
      <canvas
        ref={rainCanvasRef}
        className="absolute inset-0 pointer-events-none z-10"
        aria-hidden="true"
      />

      {/* Centered Noir Menu Container */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative z-20 w-full max-w-2xl mx-4 p-8 md:p-12 bg-[#110f15]/90 border border-amber-200/15 rounded-xl shadow-2xl"
      >
        <div className="text-xs font-mono-tabular tracking-widest text-amber-400/90 uppercase mb-3">
          Fallen Horizon 2026 · Case File #0547
        </div>

        <h1
          className="font-display text-4xl md:text-6xl font-extrabold tracking-wide text-[#f5ead6] mb-3"
          style={{ textWrap: 'balance' }}
        >
          THE LAST ALIBI
        </h1>

        <p className="text-base md:text-lg text-amber-200/80 font-medium tracking-wide mb-8">
          Every Story Has a Glitch.
        </p>

        <div className="h-px bg-amber-200/15 mb-8" />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.play('sfx_terminal');
              startNewInvestigation();
            }}
            className="flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-lg bg-red-800 hover:bg-red-700 text-[#f5ead6] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 border border-red-500/40"
          >
            <Play className="w-4 h-4 shrink-0" />
            <span>Start Investigation</span>
          </button>

          <button
            type="button"
            disabled={!hasSavedGame}
            onClick={() => {
              soundEngine.play('sfx_terminal');
              continueInvestigation();
            }}
            className={`flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-lg font-semibold text-sm transition-colors whitespace-nowrap shrink-0 border ${
              hasSavedGame
                ? 'bg-[#1c1823] hover:bg-[#272130] text-amber-100 border-amber-400/35 cursor-pointer'
                : 'bg-[#141118] text-stone-500 border-stone-800 cursor-not-allowed'
            }`}
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>
              {hasSavedGame ? `Continue Investigation (${discoveredCount} Clues)` : 'Continue Investigation'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.play('sfx_terminal');
              setActiveModal('howtoplay');
            }}
            className="flex items-center justify-center gap-2.5 px-5 py-3 rounded-lg bg-[#17141d] hover:bg-[#221d2a] text-[#e8d5b7] font-medium text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 border border-amber-200/15"
          >
            <BookOpen className="w-4 h-4 shrink-0 text-amber-400" />
            <span>How to Play</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.play('sfx_terminal');
              setActiveModal('settings');
            }}
            className="flex items-center justify-center gap-2.5 px-5 py-3 rounded-lg bg-[#17141d] hover:bg-[#221d2a] text-[#e8d5b7] font-medium text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 border border-amber-200/15"
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0 text-amber-400" />
            <span>Settings</span>
          </button>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs text-stone-400 font-mono-tabular">
          <span>Controls: WASD / Arrows · E to Inspect</span>
          <span>6 Locations · 4 Suspects · 14 Clues</span>
        </div>
      </motion.div>
    </div>
  );
};
