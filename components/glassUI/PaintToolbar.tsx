'use client';

import { Trash2 } from 'lucide-react';
import { BRUSH_COLORS, BRUSH_SIZES } from '@/configs/paintConfig';
import { usePaintStore } from '@/stores/paintStore';
import LiquidGlass from './LiquidGlass';

// Tuned in the glass-demo project's Leva panel; keep in sync with that look.
const GLASS = {
  displacementScale: 58,
  blurAmount: 0.06,
  saturation: 150,
  aberrationIntensity: 1,
  cornerRadius: 999,
  darken: 0.2,
  edgeWidth: 1,
  edgeIntensity: 0.4,
  edgeAngle: 208,
  edgeSpread: 25,
  edgeBase: 0,
};

const SIZE_DOT_PX = { Small: 6, Medium: 10, Large: 15 } as const;

function Divider() {
  return <span aria-hidden className="h-6 w-px shrink-0 bg-white/20" />;
}

export default function PaintToolbar() {
  const paintMode = usePaintStore((s) => s.paintMode);
  const brushColor = usePaintStore((s) => s.brushColor);
  const brushSize = usePaintStore((s) => s.brushSize);

  return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-10 flex justify-center">
      <div className="pointer-events-auto">
        <LiquidGlass {...GLASS} padding="10px 20px">
          <div className="flex items-center gap-4 font-sans">
            <div className="flex items-center gap-2" role="group" aria-label="Paint colors">
              {BRUSH_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-label={`Paint with ${color}`}
                  aria-pressed={brushColor === color}
                  onClick={() => usePaintStore.getState().setBrushColor(color)}
                  className={`h-6.5 w-6.5 shrink-0 cursor-pointer rounded-full transition-all duration-150 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80 ${
                    brushColor === color
                      ? 'scale-110 ring-2 ring-white'
                      : 'ring-1 ring-white/30'
                  }`}
                  style={{
                    background: `radial-gradient(120% 120% at 30% 25%, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0) 45%), ${color}`,
                  }}
                />
              ))}
            </div>

            <Divider />

            <div className="flex items-center gap-1" role="group" aria-label="Brush size">
              {BRUSH_SIZES.map(({ label, value }) => (
                <button
                  key={label}
                  type="button"
                  aria-label={`${label} brush`}
                  aria-pressed={brushSize === value}
                  onClick={() => usePaintStore.getState().setBrushSize(value)}
                  className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white/80 ${
                    brushSize === value ? 'bg-white/20' : ''
                  }`}
                >
                  <span
                    className={`rounded-full transition ${brushSize === value ? 'bg-white' : 'bg-white/50'}`}
                    style={{ width: SIZE_DOT_PX[label], height: SIZE_DOT_PX[label] }}
                  />
                </button>
              ))}
            </div>

            <Divider />

            <button
              type="button"
              aria-label="Clear canvas"
              onClick={() => usePaintStore.getState().clearStrokes()}
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/75 transition hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-white/80"
            >
              <Trash2 size={17} />
            </button>
          </div>
        </LiquidGlass>
      </div>
    </div>
  );
}
