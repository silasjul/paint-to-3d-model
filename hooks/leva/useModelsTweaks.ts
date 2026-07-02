import { useEffect } from 'react';
import { useControls, folder } from 'leva';
import { MODELS_DEFAULTS } from '@/configs/modelsConfig';
import { useLevaStore } from '@/stores/levaStore';

const scale = (value: number) => ({ value, min: 0.01, max: 10, step: 0.01, label: 'scale' });
const offset = (value: number, label: string) => ({ value, min: -10, max: 10, step: 0.01, label });
const rotation = (value: number, label: string) => ({ value, min: -180, max: 180, step: 1, label });

const cs = MODELS_DEFAULTS.canvasStand;
const pb = MODELS_DEFAULTS.paintbrush;

export function useModelsTweaks() {
  const setModels = useLevaStore((s) => s.setModels);

  const {
    csScale, csOffsetX, csOffsetY, csOffsetZ, csRotX, csRotY, csRotZ,
    pbScale, pbOffsetX, pbOffsetY, pbOffsetZ, pbRotX, pbRotY, pbRotZ,
  } = useControls(
    'Models',
    {
      'Canvas & Stand': folder(
        {
          csScale: scale(cs.scale),
          csOffsetX: offset(cs.offsetX, 'x offset'),
          csOffsetY: offset(cs.offsetY, 'y offset'),
          csOffsetZ: offset(cs.offsetZ, 'z offset'),
          csRotX: rotation(cs.rotationX, 'rotation x'),
          csRotY: rotation(cs.rotationY, 'rotation y'),
          csRotZ: rotation(cs.rotationZ, 'rotation z'),
        },
        { collapsed: true }
      ),
      Paintbrush: folder(
        {
          pbScale: scale(pb.scale),
          pbOffsetX: offset(pb.offsetX, 'x offset'),
          pbOffsetY: offset(pb.offsetY, 'y offset'),
          pbOffsetZ: offset(pb.offsetZ, 'z offset'),
          pbRotX: rotation(pb.rotationX, 'rotation x'),
          pbRotY: rotation(pb.rotationY, 'rotation y'),
          pbRotZ: rotation(pb.rotationZ, 'rotation z'),
        },
        { collapsed: true }
      ),
    },
    { collapsed: true }
  );

  useEffect(() => {
    setModels({
      canvasStand: {
        scale: csScale,
        offsetX: csOffsetX,
        offsetY: csOffsetY,
        offsetZ: csOffsetZ,
        rotationX: csRotX,
        rotationY: csRotY,
        rotationZ: csRotZ,
      },
      paintbrush: {
        scale: pbScale,
        offsetX: pbOffsetX,
        offsetY: pbOffsetY,
        offsetZ: pbOffsetZ,
        rotationX: pbRotX,
        rotationY: pbRotY,
        rotationZ: pbRotZ,
      },
    });
  }, [
    setModels,
    csScale, csOffsetX, csOffsetY, csOffsetZ, csRotX, csRotY, csRotZ,
    pbScale, pbOffsetX, pbOffsetY, pbOffsetZ, pbRotX, pbRotY, pbRotZ,
  ]);
}
