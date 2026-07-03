import { create } from 'zustand';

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
  setBrushTarget: (brushTarget: [number, number, number]) => void;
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
  paintMode: false,
  strokes: [],
  currentStroke: null,
  brushTarget: null,
  setBrushTarget: (brushTarget) => set({ brushTarget }),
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
