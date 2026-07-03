import { useEffect } from 'react';
import { button, useControls } from 'leva';
import { PAINT_DEFAULTS } from '@/configs/paintConfig';
import { useLevaStore } from '@/stores/levaStore';
import { usePaintStore } from '@/stores/paintStore';

export function usePaintTweaks() {
  const setPaint = useLevaStore((s) => s.setPaint);

  const { color, size, debug } = useControls(
    'Paint',
    {
      color: { value: PAINT_DEFAULTS.color },
      size: { value: PAINT_DEFAULTS.size, min: 0.01, max: 0.12, step: 0.001 },
      debug: { value: PAINT_DEFAULTS.debug },
      clear: button(() => usePaintStore.getState().clearStrokes()),
    },
    { collapsed: true }
  );

  useEffect(() => {
    setPaint({ color, size, debug });
  }, [setPaint, color, size, debug]);
}
