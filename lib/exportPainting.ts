import {
  PAINT_CANVAS_HEIGHT,
  PAINT_CANVAS_POSITION,
  PAINT_CANVAS_WIDTH,
} from '@/configs/paintConfig';
import { usePaintStore, type Stroke } from '@/stores/paintStore';

const EXPORT_WIDTH = 1024;
const EXPORT_HEIGHT = Math.round(EXPORT_WIDTH * (PAINT_CANVAS_HEIGHT / PAINT_CANVAS_WIDTH));
const SCALE = EXPORT_WIDTH / PAINT_CANVAS_WIDTH;

const CANVAS_TOP = PAINT_CANVAS_POSITION[1] + PAINT_CANVAS_HEIGHT / 2;

// The camera faces the canvas from -z, so world +x runs to the screen's left.
function toPixel([x, y]: [number, number, number]): [number, number] {
  return [(PAINT_CANVAS_WIDTH / 2 - x) * SCALE, (CANVAS_TOP - y) * SCALE];
}

function drawStroke(ctx: CanvasRenderingContext2D, stroke: Stroke) {
  const radiusPx = stroke.size * SCALE;
  ctx.strokeStyle = stroke.color;
  ctx.fillStyle = stroke.color;
  ctx.lineWidth = radiusPx * 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const [first, ...rest] = stroke.points.map((p) => toPixel(p.position));
  if (rest.length === 0) {
    ctx.beginPath();
    ctx.arc(first[0], first[1], radiusPx * 1.2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  ctx.beginPath();
  ctx.moveTo(first[0], first[1]);
  for (const [x, y] of rest) ctx.lineTo(x, y);
  ctx.stroke();
}

/**
 * Flattens the current strokes into a PNG data URL (white background),
 * ready to be sent to an image-recognition model. Returns null when
 * nothing has been painted.
 */
export function exportPaintingToPng(): string | null {
  const { strokes, currentStroke } = usePaintStore.getState();
  const all = currentStroke ? [...strokes, currentStroke] : strokes;
  if (all.length === 0) return null;

  const canvas = document.createElement('canvas');
  canvas.width = EXPORT_WIDTH;
  canvas.height = EXPORT_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, EXPORT_WIDTH, EXPORT_HEIGHT);
  for (const stroke of all) drawStroke(ctx, stroke);

  return canvas.toDataURL('image/png');
}
