"use client";

import { Suspense, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, OrbitControls } from "@react-three/drei";
import { ReinhardToneMapping } from "three";
import { useLevaStore } from "@/stores/levaStore";
import { usePaintStore } from "@/stores/paintStore";
import Brush from "./Brush";
import PaintCanvas from "./PaintCanvas";

function Hdri() {
  const {
    background,
    exposure,
    intensity,
    ground,
    groundHeight,
    groundRadius,
    groundScale,
  } = useLevaStore((s) => s.hdri);

  useFrame(({ gl }) => {
    gl.toneMappingExposure = exposure;
  });

  return (
    <Environment
      files="/garden_4k.hdr"
      background={background}
      environmentIntensity={intensity}
      ground={
        ground
          ? { height: groundHeight, radius: groundRadius, scale: groundScale }
          : false
      }
    />
  );
}

export default function Scene() {
  const paintMode = usePaintStore((s) => s.paintMode);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        usePaintStore.getState().togglePaintMode();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <Canvas
      camera={{ position: [0, 5, -6], fov: 50 }}
      gl={{ toneMapping: ReinhardToneMapping }}
    >
      <Suspense fallback={null}>
        <Hdri />
        <Brush />
      </Suspense>
      <PaintCanvas />
      <directionalLight position={[5, 8, 5]} intensity={1} />
      <OrbitControls target={[0, 5, 0]} enabled={!paintMode} />
    </Canvas>
  );
}
