'use client'

import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, OrbitControls } from '@react-three/drei'
import { MathUtils } from 'three'
import { useLevaStore } from '@/stores/levaStore'
import { Model as CanvasStand } from './CanvasStand'
import { Model as Paintbrush } from './Paintbrush'

const deg = MathUtils.degToRad

function Hdri() {
  const { background, blur, intensity, rotationY, ground, groundHeight, groundRadius, groundScale } =
    useLevaStore((s) => s.hdri)

  return (
    <Environment
      files="/garden_4k.hdr"
      background={background}
      backgroundBlurriness={blur}
      environmentIntensity={intensity}
      backgroundRotation={[0, deg(rotationY), 0]}
      environmentRotation={[0, deg(rotationY), 0]}
      ground={ground ? { height: groundHeight, radius: groundRadius, scale: groundScale } : false}
    />
  )
}

function Models() {
  const { canvasStand, paintbrush } = useLevaStore((s) => s.models)

  return (
    <>
      <CanvasStand
        scale={canvasStand.scale}
        position={[canvasStand.offsetX, canvasStand.offsetY, canvasStand.offsetZ]}
        rotation={[deg(canvasStand.rotationX), deg(canvasStand.rotationY), deg(canvasStand.rotationZ)]}
      />
      <Paintbrush
        scale={paintbrush.scale}
        position={[paintbrush.offsetX, paintbrush.offsetY, paintbrush.offsetZ]}
        rotation={[deg(paintbrush.rotationX), deg(paintbrush.rotationY), deg(paintbrush.rotationZ)]}
      />
    </>
  )
}

export default function Scene() {
  return (
    <Canvas camera={{ position: [0, 1.6, 5], fov: 50 }}>
      <Suspense fallback={null}>
        <Hdri />
        <Models />
      </Suspense>
      <directionalLight position={[5, 8, 5]} intensity={1} />
      <OrbitControls target={[0, 1, 0]} />
    </Canvas>
  )
}
