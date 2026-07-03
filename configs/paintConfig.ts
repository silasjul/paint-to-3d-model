export type PaintConfig = {
  color: string;
  size: number;
  debug: boolean;
};

export const PAINT_DEFAULTS: PaintConfig = {
  color: '#e63946',
  size: 0.045,
  debug: false,
};

export const PAINT_CANVAS_WIDTH = 7;
export const PAINT_CANVAS_HEIGHT = 4.5;
export const PAINT_CANVAS_POSITION: [number, number, number] = [0, 5, 0];

export const MAX_PAINT_POINTS = 1024;
export const MAX_PAINT_STROKES = 50;
