"use client";

import { Suspense, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Center, Environment, OrbitControls } from "@react-three/drei";
import { MathUtils, ReinhardToneMapping } from "three";
import { useLevaStore } from "@/stores/levaStore";
import { Model as Paintbrush } from "./Paintbrush";

const deg = MathUtils.degToRad;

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

function Brush() {
  const paintbrush = useLevaStore((s) => s.paintbrush);

  return (
    <group
      scale={paintbrush.scale}
      position={[paintbrush.offsetX, paintbrush.offsetY, paintbrush.offsetZ]}
      rotation={[
        deg(paintbrush.rotationX),
        deg(paintbrush.rotationY),
        deg(paintbrush.rotationZ),
      ]}
    >
      <Center>
        <Paintbrush />
      </Center>
    </group>
  );
}

export default function Scene() {
  const [orbitEnabled, setOrbitEnabled] = useState(true);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        setOrbitEnabled((prev) => !prev);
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
      <directionalLight position={[5, 8, 5]} intensity={1} />
      <OrbitControls target={[0, 5, 0]} enabled={orbitEnabled} />
    </Canvas>
  );
}
