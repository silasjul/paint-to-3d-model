import Scene from '@/components/Scene'
import LevaControls from '@/components/LevaControls'
import PaintToolbar from '@/components/glassUI/PaintToolbar'

export default function Home() {
  return (
    <main className="w-full h-dvh">
      <LevaControls />
      <Scene />
      <PaintToolbar />
    </main>
  )
}
