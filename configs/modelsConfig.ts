export type ModelTransform = {
  scale: number;
  offsetX: number;
  offsetY: number;
  offsetZ: number;
  rotationX: number;
  rotationY: number;
  rotationZ: number;
};

export type ModelsConfig = {
  canvasStand: ModelTransform;
  paintbrush: ModelTransform;
};

export const MODELS_DEFAULTS: ModelsConfig = {
  canvasStand: {
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    offsetZ: 0,
    rotationX: 0,
    rotationY: 0,
    rotationZ: 0,
  },
  paintbrush: {
    scale: 1,
    offsetX: 1.2,
    offsetY: 1,
    offsetZ: 0.5,
    rotationX: 0,
    rotationY: 0,
    rotationZ: 0,
  },
};
