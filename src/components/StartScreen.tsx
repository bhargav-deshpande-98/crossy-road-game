import { useEffect, useRef } from 'react'
import { COLORS } from '@/game/constants'

interface StartScreenProps {
  onStart: () => void
}

export default function StartScreen({ onStart }: StartScreenProps) {
  const chickenCanvasRef = useRef<HTMLCanvasElement>(null)

  // Draw preview chicken
  useEffect(() => {
    const canvas = chickenCanvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, 80, 80)
    ctx.save()
    ctx.translate(40, 50)
    ctx.scale(0.8, 0.8)

    // Body
    ctx.fillStyle = COLORS.chicken.body
    ctx.fillRect(-12, -10, 24, 25)
    ctx.fillStyle = COLORS.chicken.bodyShade
    ctx.fillRect(6, -10, 6, 25)

    // Head
    ctx.fillStyle = COLORS.chicken.body
    ctx.fillRect(-10, -22, 20, 14)
    ctx.fillStyle = COLORS.chicken.bodyShade
    ctx.fillRect(5, -22, 5, 14)

    // Comb
    ctx.fillStyle = COLORS.chicken.comb
    ctx.fillRect(-4, -30, 8, 10)
    ctx.fillRect(-8, -26, 4, 6)
    ctx.fillRect(4, -26, 4, 6)

    // Beak
    ctx.fillStyle = COLORS.chicken.beak
    ctx.fillRect(-3, -16, 6, 4)
    ctx.fillRect(-2, -12, 4, 3)

    // Wattle
    ctx.fillStyle = COLORS.chicken.comb
    ctx.fillRect(-2, -9, 4, 4)

    // Eyes
    ctx.fillStyle = COLORS.chicken.eye
    ctx.fillRect(-7, -20, 4, 4)
    ctx.fillRect(3, -20, 4, 4)
    ctx.fillStyle = COLORS.chicken.eyeHighlight
    ctx.fillRect(-6, -19, 2, 2)
    ctx.fillRect(4, -19, 2, 2)

    // Wings
    ctx.fillStyle = COLORS.chicken.wing
    ctx.fillRect(-16, -5, 6, 15)
    ctx.fillRect(10, -5, 6, 15)

    // Feet
    ctx.fillStyle = COLORS.chicken.beak
    ctx.fillRect(-8, 14, 4, 6)
    ctx.fillRect(4, 14, 4, 6)
    ctx.fillRect(-10, 18, 8, 3)
    ctx.fillRect(2, 18, 8, 3)

    ctx.restore()
  }, [])

  return (
    <div className="absolute inset-0 bg-black/70 flex flex-col justify-center items-center z-50 gap-8">
      <h1 className="font-game text-5xl text-green-500 text-center leading-tight drop-shadow-[4px_4px_0_#2E7D32]">
        🐔 CROSSY
        <br />
        ROAD
      </h1>

      <canvas
        ref={chickenCanvasRef}
        width={80}
        height={80}
        className="chicken-bounce"
      />

      <button onClick={onStart} className="play-button">
        TAP TO PLAY
      </button>

      <div className="font-pixel text-[10px] text-gray-400 text-center leading-loose">
        TAP or ↑ : HOP FORWARD
        <br />
        SWIPE or ←→↓ : MOVE
        <br />
        DON'T GET SQUISHED!
      </div>
    </div>
  )
}
