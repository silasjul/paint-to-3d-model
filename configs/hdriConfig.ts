export type HdriConfig = {
  background: boolean;
  blur: number;
  intensity: number;
  rotationY: number;
  ground: boolean;
  groundHeight: number;
  groundRadius: number;
  groundScale: number;
};

export const HDRI_DEFAULTS: HdriConfig = {
  background: true,
  blur: 0,
  intensity: 1,
  rotationY: 0,
  ground: true,
  groundHeight: 8,
  groundRadius: 60,
  groundScale: 100,
};
