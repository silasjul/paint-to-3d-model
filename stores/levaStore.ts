import { create } from 'zustand';
import { PAINTBRUSH_DEFAULTS, type PaintbrushConfig } from '@/configs/paintbrushConfig';
import { HDRI_DEFAULTS, type HdriConfig } from '@/configs/hdriConfig';
import { PAINT_DEFAULTS, type PaintConfig } from '@/configs/paintConfig';
import { GLASS_CARD_DEFAULTS, type GlassCardConfig } from '@/configs/glassCardConfig';

interface LevaState {
  paintbrush: PaintbrushConfig;
  setPaintbrush: (paintbrush: PaintbrushConfig) => void;
  hdri: HdriConfig;
  setHdri: (hdri: HdriConfig) => void;
  paint: PaintConfig;
  setPaint: (paint: PaintConfig) => void;
  glassCard: GlassCardConfig;
  setGlassCard: (glassCard: GlassCardConfig) => void;
}

export const useLevaStore = create<LevaState>((set) => ({
  paintbrush: PAINTBRUSH_DEFAULTS,
  setPaintbrush: (paintbrush) => set({ paintbrush }),
  hdri: HDRI_DEFAULTS,
  setHdri: (hdri) => set({ hdri }),
  paint: PAINT_DEFAULTS,
  setPaint: (paint) => set({ paint }),
  glassCard: GLASS_CARD_DEFAULTS,
  setGlassCard: (glassCard) => set({ glassCard }),
}));
