'use client';

import { RotateCcw } from 'lucide-react';
import { usePaintStore } from '@/stores/paintStore';
import { useLevaStore } from '@/stores/levaStore';
import { useGenerationStore } from '@/stores/generationStore';
import { cancelGeneration } from '@/lib/generateModel';
import { setGooErode } from '@/components/GooPaint';
import LiquidGlass from './LiquidGlass';

export default function RetryButton() {
  const phase = useGenerationStore((s) => s.phase);
  const glass = useLevaStore((s) => s.glassCard);
  const visible = phase === 'viewing';

  const handleRetry = () => {
    cancelGeneration();
    setGooErode(0);
    usePaintStore.getState().clearStrokes();
    usePaintStore.getState().setPaintMode(true);
    useGenerationStore.getState().reset();
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-7 z-10 flex justify-center">
      <div
        className={`transition-opacity duration-700 ${
          visible ? 'pointer-events-auto opacity-100 delay-500' : 'pointer-events-none opacity-0'
        }`}
      >
        <LiquidGlass {...glass} padding="10px 20px">
          <button
            type="button"
            onClick={handleRetry}
            tabIndex={visible ? 0 : -1}
            className="flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full px-2 text-sm text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white/80"
          >
            <RotateCcw size={16} />
            Paint again
          </button>
        </LiquidGlass>
      </div>
    </div>
  );
}
