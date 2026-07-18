import { useEffect } from 'react';
import { button, useControls, useCreateStore } from 'leva';
import { PAINT_DEFAULTS } from '@/configs/paintConfig';
import { useLevaStore } from '@/stores/levaStore';
import { usePaintStore } from '@/stores/paintStore';

export function usePaintTweaks(store: ReturnType<typeof useCreateStore>) {
  const setPaint = useLevaStore((s) => s.setPaint);

  const { debug } = useControls(
    'Paint',
    {
      debug: { value: PAINT_DEFAULTS.debug },
      clear: button(() => usePaintStore.getState().clearStrokes()),
    },
    { collapsed: true },
    { store }
  );

  useEffect(() => {
    setPaint({ debug });
  }, [setPaint, debug]);
}
