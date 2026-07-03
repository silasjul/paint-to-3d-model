import { useEffect } from 'react';
import { useControls } from 'leva';
import { PAINTBRUSH_DEFAULTS } from '@/configs/paintbrushConfig';
import { useLevaStore } from '@/stores/levaStore';

export function usePaintbrushTweaks() {
  const setPaintbrush = useLevaStore((s) => s.setPaintbrush);

  const { scale, offsetX, offsetY, offsetZ, rotationX, rotationY, rotationZ } = useControls(
    'Paintbrush',
    {
      scale: { value: PAINTBRUSH_DEFAULTS.scale, min: 0.001, max: 2, step: 0.001 },
      offsetX: { value: PAINTBRUSH_DEFAULTS.offsetX, min: -10, max: 10, step: 0.01, label: 'x offset' },
      offsetY: { value: PAINTBRUSH_DEFAULTS.offsetY, min: -10, max: 10, step: 0.01, label: 'y offset' },
      offsetZ: { value: PAINTBRUSH_DEFAULTS.offsetZ, min: -10, max: 10, step: 0.01, label: 'z offset' },
      rotationX: { value: PAINTBRUSH_DEFAULTS.rotationX, min: -180, max: 180, step: 1, label: 'rotation x' },
      rotationY: { value: PAINTBRUSH_DEFAULTS.rotationY, min: -180, max: 180, step: 1, label: 'rotation y' },
      rotationZ: { value: PAINTBRUSH_DEFAULTS.rotationZ, min: -180, max: 180, step: 1, label: 'rotation z' },
    },
    { collapsed: true }
  );

  useEffect(() => {
    setPaintbrush({ scale, offsetX, offsetY, offsetZ, rotationX, rotationY, rotationZ });
  }, [setPaintbrush, scale, offsetX, offsetY, offsetZ, rotationX, rotationY, rotationZ]);
}
