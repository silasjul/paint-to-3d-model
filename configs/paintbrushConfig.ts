export type PaintbrushConfig = {
  scale: number;
  offsetX: number;
  offsetY: number;
  offsetZ: number;
  rotationX: number;
  rotationY: number;
  rotationZ: number;
};

export const PAINTBRUSH_DEFAULTS: PaintbrushConfig = {
  scale: 0.02,
  offsetX: 1.2,
  offsetY: 1,
  offsetZ: 0.5,
  rotationX: 0,
  rotationY: 0,
  rotationZ: 0,
};
