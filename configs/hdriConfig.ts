export type HdriConfig = {
  background: boolean;
  exposure: number;
  intensity: number;
  ground: boolean;
  groundHeight: number;
  groundRadius: number;
  groundScale: number;
};

export const HDRI_DEFAULTS: HdriConfig = {
  background: true,
  exposure: 2,
  intensity: 1.5,
  ground: true,
  groundHeight: 10.5,
  groundRadius: 62,
  groundScale: 36,
};
