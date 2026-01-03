import { GameCanvas } from '@/components'

export default function GamePage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-b from-sky-400 via-sky-300 to-green-200">
      <GameCanvas />
    </main>
  )
}
