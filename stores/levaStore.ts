import { create } from 'zustand';
import { PAINTBRUSH_DEFAULTS, type PaintbrushConfig } from '@/configs/paintbrushConfig';
import { HDRI_DEFAULTS, type HdriConfig } from '@/configs/hdriConfig';

interface LevaState {
  paintbrush: PaintbrushConfig;
  setPaintbrush: (paintbrush: PaintbrushConfig) => void;
  hdri: HdriConfig;
  setHdri: (hdri: HdriConfig) => void;
}

export const useLevaStore = create<LevaState>((set) => ({
  paintbrush: PAINTBRUSH_DEFAULTS,
  setPaintbrush: (paintbrush) => set({ paintbrush }),
  hdri: HDRI_DEFAULTS,
  setHdri: (hdri) => set({ hdri }),
}));
