import { useEffect } from 'react';
import { type ThreeEvent } from '@react-three/fiber';
import { DoubleSide, Vector3 } from 'three';
import {
  MAX_PAINT_POINTS,
  MAX_PAINT_STROKES,
  PAINT_CANVAS_HEIGHT,
  PAINT_CANVAS_POSITION,
  PAINT_CANVAS_WIDTH,
} from '@/configs/paintConfig';
import { usePaintStore, type StrokePoint } from '@/stores/paintStore';
import { useGenerationStore } from '@/stores/generationStore';
import GooPaint from './GooPaint';

const MIN_POINT_DISTANCE = 0.06;
const RAW_POINT_BUDGET = MAX_PAINT_POINTS - 8;

function toStrokePoint(e: ThreeEvent<PointerEvent>): StrokePoint {
  return {
    position: [e.point.x, e.point.y, e.point.z],
    uv: e.uv ? [e.uv.x, e.uv.y] : [0, 0],
  };
}

function rawPointCount() {
  const { strokes, currentStroke } = usePaintStore.getState();
  return (
    strokes.reduce((n, s) => n + s.points.length, 0) + (currentStroke?.points.length ?? 0)
  );
}

export default function PaintCanvas() {
  const paintMode = usePaintStore((s) => s.paintMode);
  const phase = useGenerationStore((s) => s.phase);

  useEffect(() => {
    document.body.style.cursor = paintMode && phase === 'painting' ? 'crosshair' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [paintMode, phase]);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    const state = usePaintStore.getState();
    if (!state.paintMode) return;
    if (useGenerationStore.getState().phase !== 'painting') return;
    if (state.strokes.length >= MAX_PAINT_STROKES || rawPointCount() >= RAW_POINT_BUDGET) return;
    e.stopPropagation();
    state.setBrushTarget([e.point.x, e.point.y, e.point.z]);
    state.startStroke(state.brushColor, state.brushSize, toStrokePoint(e));
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    const { currentStroke: active, addPoint, setBrushTarget } = usePaintStore.getState();
    if (!active) return;
    setBrushTarget([e.point.x, e.point.y, e.point.z]);
    if (rawPointCount() >= RAW_POINT_BUDGET) return;
    const lastPosition = active.points[active.points.length - 1].position;
    if (e.point.distanceTo(new Vector3(...lastPosition)) < MIN_POINT_DISTANCE) return;
    addPoint(toStrokePoint(e));
  };

  const handleStrokeEnd = () => usePaintStore.getState().endStroke();

  return (
    <group>
      <mesh
        position={PAINT_CANVAS_POSITION}
        rotation={[0, Math.PI, 0]}
        visible={false}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handleStrokeEnd}
        onPointerLeave={handleStrokeEnd}
      >
        <planeGeometry args={[PAINT_CANVAS_WIDTH, PAINT_CANVAS_HEIGHT]} />
        <meshBasicMaterial side={DoubleSide} />
      </mesh>
      <GooPaint />
    </group>
  );
}
