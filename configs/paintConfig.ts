export type PaintConfig = {
  debug: boolean;
};

export const PAINT_DEFAULTS: PaintConfig = {
  debug: false,
};

export const BRUSH_COLORS = [
  '#1d1d1f',
  '#ffffff',
  '#e63946',
  '#f77f00',
  '#ffd166',
  '#2a9d8f',
  '#4895ef',
  '#9b5de5',
  '#f15bb5',
] as const;

export const BRUSH_SIZES = [
  { label: 'Small', value: 0.02 },
  { label: 'Medium', value: 0.045 },
  { label: 'Large', value: 0.08 },
] as const;

export const DEFAULT_BRUSH_COLOR = '#e63946';
export const DEFAULT_BRUSH_SIZE = 0.045;

export const PAINT_CANVAS_WIDTH = 12;
export const PAINT_CANVAS_HEIGHT = 7.5;
export const PAINT_CANVAS_POSITION: [number, number, number] = [0, 5, 0];

export const MAX_PAINT_POINTS = 1024;
export const MAX_PAINT_STROKES = 50;
