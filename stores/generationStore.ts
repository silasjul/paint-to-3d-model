import { create } from 'zustand';

export type GenerationPhase = 'painting' | 'generating' | 'viewing';
export type GenerationStage = 'analyzing' | 'preview' | 'refine' | 'loading';

interface GenerationState {
  phase: GenerationPhase;
  stage: GenerationStage;
  progress: number;
  modelUrl: string | null;
  error: string | null;
  beginGeneration: () => void;
  setStage: (stage: GenerationStage) => void;
  setProgress: (progress: number) => void;
  setModelUrl: (modelUrl: string) => void;
  modelReady: () => void;
  fail: (error: string) => void;
  clearError: () => void;
  reset: () => void;
}

const INITIAL = {
  phase: 'painting' as const,
  stage: 'analyzing' as const,
  progress: 0,
  modelUrl: null,
  error: null,
};

export const useGenerationStore = create<GenerationState>((set) => ({
  ...INITIAL,
  beginGeneration: () => set({ ...INITIAL, phase: 'generating' }),
  setStage: (stage) => set({ stage }),
  setProgress: (progress) => set((s) => ({ progress: Math.max(s.progress, progress) })),
  setModelUrl: (modelUrl) => set({ modelUrl }),
  modelReady: () => set({ phase: 'viewing', progress: 100 }),
  fail: (error) => set({ phase: 'painting', error }),
  clearError: () => set({ error: null }),
  reset: () => set(INITIAL),
}));
