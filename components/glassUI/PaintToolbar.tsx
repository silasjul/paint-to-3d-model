'use client';

import { useState } from 'react';
import { Check, LoaderCircle, Orbit, Trash2 } from 'lucide-react';
import { BRUSH_COLORS, BRUSH_SIZES } from '@/configs/paintConfig';
import { usePaintStore } from '@/stores/paintStore';
import { useLevaStore } from '@/stores/levaStore';
import { exportPaintingToPng } from '@/lib/exportPainting';
import LiquidGlass from './LiquidGlass';

const SIZE_DOT_PX = { Small: 5, Medium: 9, Large: 14 } as const;

function Divider() {
  return <span aria-hidden className="mx-3 h-5 w-px shrink-0 rounded-full bg-white/25" />;
}

function ColorPalette() {
  const brushColor = usePaintStore((s) => s.brushColor);

  return (
    <div className="flex h-9 items-center gap-2.5" role="group" aria-label="Paint colors">
      {BRUSH_COLORS.map((color) => (
        <button
          key={color}
          type="button"
          aria-label={`Paint with ${color}`}
          aria-pressed={brushColor === color}
          onClick={() => usePaintStore.getState().setBrushColor(color)}
          className={`h-6 w-6 shrink-0 cursor-pointer rounded-full shadow-[0_1px_4px_rgba(0,0,0,0.3)] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80 ${
            brushColor === color ? 'scale-125 ring-2 ring-white' : 'ring-1 ring-white/30 hover:scale-110'
          }`}
          style={{
            background: `radial-gradient(120% 120% at 30% 25%, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0) 45%), ${color}`,
          }}
        />
      ))}
    </div>
  );
}

function BrushSizes() {
  const brushSize = usePaintStore((s) => s.brushSize);

  return (
    <div className="flex items-center gap-1" role="group" aria-label="Brush size">
      {BRUSH_SIZES.map(({ label, value }) => (
        <button
          key={label}
          type="button"
          title={`${label} brush`}
          aria-label={`${label} brush`}
          aria-pressed={brushSize === value}
          onClick={() => usePaintStore.getState().setBrushSize(value)}
          className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white/80 ${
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
  );
}

function OrbitToggle() {
  const paintMode = usePaintStore((s) => s.paintMode);

  return (
    <button
      type="button"
      title="Move camera (Space)"
      aria-label="Move camera"
      aria-pressed={!paintMode}
      onClick={() => usePaintStore.getState().togglePaintMode()}
      className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-white/80 ${
        !paintMode ? 'bg-white/25 text-white' : 'text-white/60 hover:bg-white/10 hover:text-white/90'
      }`}
    >
      <Orbit size={17} />
    </button>
  );
}

function ClearButton() {
  return (
    <button
      type="button"
      title="Clear canvas"
      aria-label="Clear canvas"
      onClick={() => usePaintStore.getState().clearStrokes()}
      className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/70 transition hover:bg-red-400/20 hover:text-red-200 focus-visible:outline-2 focus-visible:outline-white/80"
    >
      <Trash2 size={17} />
    </button>
  );
}

function SendButton() {
  const [sending, setSending] = useState(false);
  const hasPaint = usePaintStore((s) => s.strokes.length > 0 || s.currentStroke !== null);

  const handleSend = async () => {
    const dataUrl = exportPaintingToPng();
    if (!dataUrl) return;
    setSending(true);
    try {
      const res = await fetch('/api/analyze-painting', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl }),
      });
      const body = await res.text();
      if (!res.ok) {
        console.error(`Analysis failed (${res.status}):`, body);
        return;
      }
      console.log('Analysis result:', JSON.parse(body));
    } finally {
      setSending(false);
    }
  };

  return (
    <button
      type="button"
      title="Send drawing"
      aria-label="Send drawing"
      disabled={!hasPaint || sending}
      onClick={handleSend}
      className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/80 transition enabled:hover:bg-emerald-400/25 enabled:hover:text-emerald-100 focus-visible:outline-2 focus-visible:outline-white/80 disabled:cursor-default disabled:text-white/30"
    >
      {sending ? <LoaderCircle size={17} className="animate-spin" /> : <Check size={17} />}
    </button>
  );
}

export default function PaintToolbar() {
  const glass = useLevaStore((s) => s.glassCard);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-7 z-10 flex justify-center">
      <div className="pointer-events-auto flex items-center gap-3">
        <LiquidGlass {...glass} padding="10px 20px">
          <div className="flex items-center">
            <ColorPalette />
            <Divider />
            <BrushSizes />
            <Divider />
            <OrbitToggle />
          </div>
        </LiquidGlass>

        <LiquidGlass {...glass} padding="10px">
          <ClearButton />
        </LiquidGlass>

        <LiquidGlass {...glass} padding="10px">
          <SendButton />
        </LiquidGlass>
      </div>
    </div>
  );
}
