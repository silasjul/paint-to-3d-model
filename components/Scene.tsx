"use client";

import { Suspense, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, OrbitControls } from "@react-three/drei";
import { ReinhardToneMapping } from "three";
import { useLevaStore } from "@/stores/levaStore";
import { usePaintStore } from "@/stores/paintStore";
import { useGenerationStore } from "@/stores/generationStore";
import { useLoadingStore } from "@/stores/loadingStore";
import Brush from "./Brush";
import PaintCanvas from "./PaintCanvas";
import GeneratedModel from "./GeneratedModel";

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

// Mounts only once every sibling in its Suspense boundary (incl. the HDRI) has resolved
function AssetsReady() {
  const setAssetsReady = useLoadingStore((s) => s.setAssetsReady);
  useEffect(() => setAssetsReady(), [setAssetsReady]);
  return null;
}

export default function Scene() {
  const paintMode = usePaintStore((s) => s.paintMode);
  const phase = useGenerationStore((s) => s.phase);
  const modelUrl = useGenerationStore((s) => s.modelUrl);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        if (useGenerationStore.getState().phase !== "painting") return;
        e.preventDefault();
        usePaintStore.getState().togglePaintMode();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <Canvas
      camera={{ position: [0, 5, -9.5], fov: 50 }}
      gl={{ toneMapping: ReinhardToneMapping }}
      onCreated={({ camera }) => camera.lookAt(0, 5, 0)}
    >
      <Suspense fallback={null}>
        <Hdri />
        {phase === "painting" && <Brush />}
        <AssetsReady />
      </Suspense>
      {modelUrl && (
        <Suspense fallback={null}>
          <GeneratedModel key={modelUrl} url={modelUrl} />
        </Suspense>
      )}
      <PaintCanvas />
      <directionalLight position={[5, 8, 5]} intensity={1} />
      <OrbitControls
        target={[0, 5, 0]}
        enabled={!paintMode || phase !== "painting"}
      />
    </Canvas>
  );
}
