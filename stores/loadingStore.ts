import { create } from 'zustand';

interface LoadingState {
  assetsReady: boolean;
  setAssetsReady: () => void;
}

export const useLoadingStore = create<LoadingState>((set) => ({
  assetsReady: false,
  setAssetsReady: () => set({ assetsReady: true }),
}));
