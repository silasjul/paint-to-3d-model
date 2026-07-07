import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Box3, Group, Vector3 } from 'three';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { PAINT_CANVAS_POSITION } from '@/configs/paintConfig';
import { usePaintStore } from '@/stores/paintStore';
import { useGenerationStore } from '@/stores/generationStore';
import { getGooErode, setGooErode } from './GooPaint';

const TARGET_SIZE = 3.2;

export default function GeneratedModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const group = useRef<Group>(null);
  const spin = useRef<Group>(null);
  const revealed = useRef(false);

  const { fit, offset } = useMemo(() => {
    const box = new Box3().setFromObject(scene);
    const size = box.getSize(new Vector3());
    const center = box.getCenter(new Vector3());
    const fit = TARGET_SIZE / Math.max(size.x, size.y, size.z, 1e-6);
    return { fit, offset: center.multiplyScalar(-fit) };
  }, [scene]);

  useGSAP(() => {
    useGenerationStore.getState().modelReady();
    const tl = gsap.timeline();
    tl.to(getGooErode(), {
      value: 0.3,
      duration: 0.9,
      ease: 'power2.in',
      onComplete: () => {
        usePaintStore.getState().clearStrokes();
        setGooErode(0);
      },
    });
    tl.fromTo(
      group.current!.scale,
      { x: 0, y: 0, z: 0 },
      {
        x: 1,
        y: 1,
        z: 1,
        duration: 1.1,
        ease: 'back.out(1.4)',
        onComplete: () => {
          revealed.current = true;
        },
      },
      0.45
    );
    tl.from(spin.current!.rotation, { y: Math.PI * 3, duration: 1.4, ease: 'power3.out' }, 0.45);
  }, []);

  useFrame((_, delta) => {
    if (revealed.current && spin.current) spin.current.rotation.y += delta * 0.25;
  });

  return (
    <group ref={group} position={PAINT_CANVAS_POSITION} scale={0}>
      <group ref={spin} rotation={[0, Math.PI, 0]}>
        <group scale={fit} position={offset}>
          <primitive object={scene} />
        </group>
      </group>
    </group>
  );
}
