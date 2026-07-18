import { useEffect } from 'react';
import { useControls, useCreateStore } from 'leva';
import { HDRI_DEFAULTS } from '@/configs/hdriConfig';
import { useLevaStore } from '@/stores/levaStore';

export function useHdriTweaks(store: ReturnType<typeof useCreateStore>) {
  const setHdri = useLevaStore((s) => s.setHdri);

  const { background, exposure, intensity, ground, groundHeight, groundRadius, groundScale } =
    useControls(
      'HDRI',
      {
        background: HDRI_DEFAULTS.background,
        exposure: { value: HDRI_DEFAULTS.exposure, min: 0, max: 2, step: 0.01 },
        intensity: { value: HDRI_DEFAULTS.intensity, min: 0, max: 3, step: 0.05, label: 'light intensity' },
        ground: HDRI_DEFAULTS.ground,
        groundHeight: { value: HDRI_DEFAULTS.groundHeight, min: 0, max: 50, step: 0.5, label: 'ground height' },
        groundRadius: { value: HDRI_DEFAULTS.groundRadius, min: 1, max: 200, step: 1, label: 'ground radius' },
        groundScale: { value: HDRI_DEFAULTS.groundScale, min: 1, max: 500, step: 1, label: 'ground scale' },
      },
      { collapsed: true },
      { store }
    );

  useEffect(() => {
    setHdri({ background, exposure, intensity, ground, groundHeight, groundRadius, groundScale });
  }, [setHdri, background, exposure, intensity, ground, groundHeight, groundRadius, groundScale]);
}
