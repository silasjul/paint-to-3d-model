import { create } from 'zustand';
import { DEFAULT_BRUSH_COLOR, DEFAULT_BRUSH_SIZE } from '@/configs/paintConfig';

export type StrokePoint = {
  position: [number, number, number];
  uv: [number, number];
};

export type Stroke = {
  id: number;
  color: string;
  size: number;
  points: StrokePoint[];
};

interface PaintState {
  paintMode: boolean;
  strokes: Stroke[];
  currentStroke: Stroke | null;
  brushTarget: [number, number, number] | null;
  brushColor: string;
  brushSize: number;
  setBrushColor: (brushColor: string) => void;
  setBrushSize: (brushSize: number) => void;
  setBrushTarget: (brushTarget: [number, number, number]) => void;
  setPaintMode: (paintMode: boolean) => void;
  togglePaintMode: () => void;
  startStroke: (color: string, size: number, point: StrokePoint) => void;
  addPoint: (point: StrokePoint) => void;
  endStroke: () => void;
  clearStrokes: () => void;
}

let nextStrokeId = 1;

const finishStroke = (s: Pick<PaintState, 'strokes' | 'currentStroke'>) =>
  s.currentStroke
    ? { strokes: [...s.strokes, s.currentStroke], currentStroke: null }
    : {};

export const usePaintStore = create<PaintState>((set) => ({
  paintMode: true,
  strokes: [],
  currentStroke: null,
  brushTarget: null,
  brushColor: DEFAULT_BRUSH_COLOR,
  brushSize: DEFAULT_BRUSH_SIZE,
  setBrushColor: (brushColor) => set({ brushColor }),
  setBrushSize: (brushSize) => set({ brushSize }),
  setBrushTarget: (brushTarget) => set({ brushTarget }),
  setPaintMode: (paintMode) => set((s) => ({ paintMode, ...finishStroke(s) })),
  togglePaintMode: () =>
    set((s) => ({ paintMode: !s.paintMode, ...finishStroke(s) })),
  startStroke: (color, size, point) =>
    set({ currentStroke: { id: nextStrokeId++, color, size, points: [point] } }),
  addPoint: (point) =>
    set((s) =>
      s.currentStroke
        ? { currentStroke: { ...s.currentStroke, points: [...s.currentStroke.points, point] } }
        : {}
    ),
  endStroke: () => set(finishStroke),
  clearStrokes: () => set({ strokes: [], currentStroke: null }),
}));
