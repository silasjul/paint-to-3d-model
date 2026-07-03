export type PaintbrushConfig = {
  scale: number;
  restOffsetX: number;
  restOffsetY: number;
  restOffsetZ: number;
  restRotationX: number;
  restRotationY: number;
  restRotationZ: number;
  paintRotationX: number;
  paintRotationY: number;
  paintRotationZ: number;
  tipLength: number;
  tipDip: number;
  tintCoverage: number;
};

// Offsets and rotations are camera-local: the rest pose sticks to the screen
// like a first-person hand, and the paint rotation is how the brush is held
// against the canvas relative to the viewer.
export const PAINTBRUSH_DEFAULTS: PaintbrushConfig = {
  scale: 0.02,
  restOffsetX: 1.1,
  restOffsetY: -0.85,
  restOffsetZ: -2.6,
  restRotationX: -75,
  restRotationY: 0,
  restRotationZ: -20,
  paintRotationX: 135,
  paintRotationY: 0,
  paintRotationZ: 0,
  tipLength: 1.2,
  tipDip: 0.1,
  tintCoverage: 2,
};
