import { useEffect } from 'react';
import { useControls, useCreateStore } from 'leva';
import { PAINTBRUSH_DEFAULTS } from '@/configs/paintbrushConfig';
import { useLevaStore } from '@/stores/levaStore';

export function usePaintbrushTweaks(store: ReturnType<typeof useCreateStore>) {
  const setPaintbrush = useLevaStore((s) => s.setPaintbrush);

  const {
    scale,
    restOffsetX,
    restOffsetY,
    restOffsetZ,
    restRotationX,
    restRotationY,
    restRotationZ,
    paintRotationX,
    paintRotationY,
    paintRotationZ,
    tipLength,
    tipDip,
    tintCoverage,
  } = useControls(
    'Paintbrush',
    {
      scale: { value: PAINTBRUSH_DEFAULTS.scale, min: 0.001, max: 2, step: 0.001 },
      restOffsetX: { value: PAINTBRUSH_DEFAULTS.restOffsetX, min: -5, max: 5, step: 0.01, label: 'rest x' },
      restOffsetY: { value: PAINTBRUSH_DEFAULTS.restOffsetY, min: -5, max: 5, step: 0.01, label: 'rest y' },
      restOffsetZ: { value: PAINTBRUSH_DEFAULTS.restOffsetZ, min: -10, max: 0, step: 0.01, label: 'rest z' },
      restRotationX: { value: PAINTBRUSH_DEFAULTS.restRotationX, min: -180, max: 180, step: 1, label: 'rest rot x' },
      restRotationY: { value: PAINTBRUSH_DEFAULTS.restRotationY, min: -180, max: 180, step: 1, label: 'rest rot y' },
      restRotationZ: { value: PAINTBRUSH_DEFAULTS.restRotationZ, min: -180, max: 180, step: 1, label: 'rest rot z' },
      paintRotationX: { value: PAINTBRUSH_DEFAULTS.paintRotationX, min: -180, max: 180, step: 1, label: 'paint rot x' },
      paintRotationY: { value: PAINTBRUSH_DEFAULTS.paintRotationY, min: -180, max: 180, step: 1, label: 'paint rot y' },
      paintRotationZ: { value: PAINTBRUSH_DEFAULTS.paintRotationZ, min: -180, max: 180, step: 1, label: 'paint rot z' },
      tipLength: { value: PAINTBRUSH_DEFAULTS.tipLength, min: 0, max: 2, step: 0.01, label: 'tip length' },
      tipDip: { value: PAINTBRUSH_DEFAULTS.tipDip, min: 0, max: 2, step: 0.005, label: 'tip dip' },
      tintCoverage: { value: PAINTBRUSH_DEFAULTS.tintCoverage, min: 0, max: 4, step: 0.01, label: 'tint coverage' },
    },
    { collapsed: true },
    { store }
  );

  useEffect(() => {
    setPaintbrush({
      scale,
      restOffsetX,
      restOffsetY,
      restOffsetZ,
      restRotationX,
      restRotationY,
      restRotationZ,
      paintRotationX,
      paintRotationY,
      paintRotationZ,
      tipLength,
      tipDip,
      tintCoverage,
    });
  }, [
    setPaintbrush,
    scale,
    restOffsetX,
    restOffsetY,
    restOffsetZ,
    restRotationX,
    restRotationY,
    restRotationZ,
    paintRotationX,
    paintRotationY,
    paintRotationZ,
    tipLength,
    tipDip,
    tintCoverage,
  ]);
}
