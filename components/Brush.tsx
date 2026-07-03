import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Center } from '@react-three/drei';
import { Euler, Group, MathUtils, Quaternion, Vector3 } from 'three';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useLevaStore } from '@/stores/levaStore';
import { usePaintStore } from '@/stores/paintStore';
import { Model as Paintbrush } from './Paintbrush';

const deg = MathUtils.degToRad;

const TO_PAINT = { duration: 0.35, ease: 'power3.out' };
const TO_REST = { duration: 0.55, ease: 'power2.inOut' };
const TARGET_DAMP = 25;

const restPos = new Vector3();
const restQuat = new Quaternion();
const paintPos = new Vector3();
const paintQuat = new Quaternion();
const tipDir = new Vector3();
const dipDir = new Vector3();
const rawTarget = new Vector3();
const euler = new Euler();

export default function Brush() {
  const group = useRef<Group>(null);
  const blend = useRef({ value: 0 });
  const smoothTarget = useRef<Vector3 | null>(null);
  const scale = useLevaStore((s) => s.paintbrush.scale);
  const painting = usePaintStore((s) => s.currentStroke !== null);

  useGSAP(() => {
    gsap.to(blend.current, {
      value: painting ? 1 : 0,
      ...(painting ? TO_PAINT : TO_REST),
      overwrite: true,
    });
  }, [painting]);

  useFrame(({ camera }, delta) => {
    const g = group.current;
    if (!g) return;
    const cfg = useLevaStore.getState().paintbrush;

    camera.updateMatrixWorld();
    restPos
      .set(cfg.restOffsetX, cfg.restOffsetY, cfg.restOffsetZ)
      .applyMatrix4(camera.matrixWorld);
    restQuat
      .setFromEuler(
        euler.set(deg(cfg.restRotationX), deg(cfg.restRotationY), deg(cfg.restRotationZ))
      )
      .premultiply(camera.quaternion);

    const target = usePaintStore.getState().brushTarget;
    if (target) {
      rawTarget.set(target[0], target[1], target[2]);
      if (!smoothTarget.current) smoothTarget.current = rawTarget.clone();
      const st = smoothTarget.current;
      st.x = MathUtils.damp(st.x, rawTarget.x, TARGET_DAMP, delta);
      st.y = MathUtils.damp(st.y, rawTarget.y, TARGET_DAMP, delta);
      st.z = MathUtils.damp(st.z, rawTarget.z, TARGET_DAMP, delta);
    }

    const st = smoothTarget.current;
    if (st) {
      paintQuat
        .setFromEuler(
          euler.set(deg(cfg.paintRotationX), deg(cfg.paintRotationY), deg(cfg.paintRotationZ))
        )
        .premultiply(camera.quaternion);
      // Place the group so the brush tip (local +z, tipLength away) lands on
      // the target, then dip it straight into the canvas along the view
      // direction so it sinks into the paint instead of sliding along it.
      tipDir.set(0, 0, 1).applyQuaternion(paintQuat);
      camera.getWorldDirection(dipDir);
      paintPos
        .copy(st)
        .addScaledVector(tipDir, -cfg.tipLength)
        .addScaledVector(dipDir, cfg.tipDip);
      g.position.lerpVectors(restPos, paintPos, blend.current.value);
      g.quaternion.slerpQuaternions(restQuat, paintQuat, blend.current.value);
    } else {
      g.position.copy(restPos);
      g.quaternion.copy(restQuat);
    }
  });

  return (
    <group ref={group}>
      <group scale={scale}>
        <Center>
          <Paintbrush />
        </Center>
      </group>
    </group>
  );
}
