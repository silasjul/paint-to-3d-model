import Scene from '@/components/Scene'
import LoadingScreen from '@/components/LoadingScreen'
import LevaControls from '@/components/LevaControls'
import PaintToolbar from '@/components/glassUI/PaintToolbar'
import RetryButton from '@/components/glassUI/RetryButton'

export default function Home() {
  return (
    <main className="w-full h-dvh">
      <LevaControls />
      <Scene />
      <PaintToolbar />
      <RetryButton />
      <LoadingScreen />
    </main>
  )
}
