import { create } from 'zustand';
import { MODELS_DEFAULTS, type ModelsConfig } from '@/configs/modelsConfig';
import { HDRI_DEFAULTS, type HdriConfig } from '@/configs/hdriConfig';

interface LevaState {
  models: ModelsConfig;
  setModels: (models: ModelsConfig) => void;
  hdri: HdriConfig;
  setHdri: (hdri: HdriConfig) => void;
}

export const useLevaStore = create<LevaState>((set) => ({
  models: MODELS_DEFAULTS,
  setModels: (models) => set({ models }),
  hdri: HDRI_DEFAULTS,
  setHdri: (hdri) => set({ hdri }),
}));
