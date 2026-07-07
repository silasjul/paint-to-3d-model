import {
  PAINT_CANVAS_HEIGHT,
  PAINT_CANVAS_POSITION,
  PAINT_CANVAS_WIDTH,
} from '@/configs/paintConfig';
import { usePaintStore, type Stroke } from '@/stores/paintStore';

const MAX_EXPORT_SIZE = 1024;
const CROP_PADDING = 0.35;

type Crop = { minX: number; maxX: number; minY: number; maxY: number };

function cropToStrokes(strokes: Stroke[]): Crop {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const stroke of strokes) {
    const radius = stroke.size * 1.2;
    for (const { position: [x, y] } of stroke.points) {
      minX = Math.min(minX, x - radius);
      maxX = Math.max(maxX, x + radius);
      minY = Math.min(minY, y - radius);
      maxY = Math.max(maxY, y + radius);
    }
  }

  const canvasTop = PAINT_CANVAS_POSITION[1] + PAINT_CANVAS_HEIGHT / 2;
  const canvasBottom = PAINT_CANVAS_POSITION[1] - PAINT_CANVAS_HEIGHT / 2;
  return {
    minX: Math.max(minX - CROP_PADDING, -PAINT_CANVAS_WIDTH / 2),
    maxX: Math.min(maxX + CROP_PADDING, PAINT_CANVAS_WIDTH / 2),
    minY: Math.max(minY - CROP_PADDING, canvasBottom),
    maxY: Math.min(maxY + CROP_PADDING, canvasTop),
  };
}

function drawStroke(
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  toPixel: (p: [number, number, number]) => [number, number],
  scale: number
) {
  const radiusPx = stroke.size * scale;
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
 * cropped to the painted area plus a little padding, ready to be sent
 * to an image-recognition model. Returns null when nothing has been painted.
 */
export function exportPaintingToPng(): string | null {
  const { strokes, currentStroke } = usePaintStore.getState();
  const all = currentStroke ? [...strokes, currentStroke] : strokes;
  if (all.length === 0) return null;

  const crop = cropToStrokes(all);
  const cropWidth = crop.maxX - crop.minX;
  const cropHeight = crop.maxY - crop.minY;
  const scale = MAX_EXPORT_SIZE / Math.max(cropWidth, cropHeight);

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(cropWidth * scale);
  canvas.height = Math.round(cropHeight * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // The camera faces the canvas from -z, so world +x runs to the screen's left.
  const toPixel = ([x, y]: [number, number, number]): [number, number] => [
    (crop.maxX - x) * scale,
    (crop.maxY - y) * scale,
  ];

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (const stroke of all) drawStroke(ctx, stroke, toPixel, scale);

  return canvas.toDataURL('image/png');
}
