import { useEffect } from 'react';
import { useControls } from 'leva';
import { HDRI_DEFAULTS } from '@/configs/hdriConfig';
import { useLevaStore } from '@/stores/levaStore';

export function useHdriTweaks() {
  const setHdri = useLevaStore((s) => s.setHdri);

  const { background, blur, intensity, rotationY, ground, groundHeight, groundRadius, groundScale } =
    useControls(
      'HDRI',
      {
        background: HDRI_DEFAULTS.background,
        blur: { value: HDRI_DEFAULTS.blur, min: 0, max: 1, step: 0.01 },
        intensity: { value: HDRI_DEFAULTS.intensity, min: 0, max: 3, step: 0.05 },
        rotationY: { value: HDRI_DEFAULTS.rotationY, min: -180, max: 180, step: 1, label: 'rotation y' },
        ground: HDRI_DEFAULTS.ground,
        groundHeight: { value: HDRI_DEFAULTS.groundHeight, min: 0, max: 50, step: 0.5, label: 'ground height' },
        groundRadius: { value: HDRI_DEFAULTS.groundRadius, min: 1, max: 200, step: 1, label: 'ground radius' },
        groundScale: { value: HDRI_DEFAULTS.groundScale, min: 1, max: 500, step: 1, label: 'ground scale' },
      },
      { collapsed: true }
    );

  useEffect(() => {
    setHdri({ background, blur, intensity, rotationY, ground, groundHeight, groundRadius, groundScale });
  }, [setHdri, background, blur, intensity, rotationY, ground, groundHeight, groundRadius, groundScale]);
}
