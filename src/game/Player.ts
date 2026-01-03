import { COLORS, HOP_DURATION } from './constants'
import type { PlayerState, Direction } from './types'

const ROTATION_MAP: Record<Direction, number> = {
  up: 0,
  down: Math.PI,
  left: -Math.PI / 2,
  right: Math.PI / 2,
}

export function createPlayer(x: number, y: number): PlayerState {
  return {
    x,
    y,
    targetX: x,
    targetY: y,
    facing: 'up',
    isAlive: true,
    onLog: null,
  }
}

export function drawPlayer(
  ctx: CanvasRenderingContext2D,
  player: PlayerState,
  offsetY: number,
  isHopping: boolean,
  hopStartTime: number
) {
  const screenX = player.x
  const screenY = player.y - offsetY

  ctx.save()
  ctx.translate(screenX, screenY)

  // Hop animation - add jump height
  if (isHopping) {
    const hopProgress = Math.min(1, (Date.now() - hopStartTime) / HOP_DURATION)
    const jumpHeight = Math.sin(hopProgress * Math.PI) * 15
    ctx.translate(0, -jumpHeight)
  }

  // Draw shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
  ctx.beginPath()
  ctx.ellipse(0, 15, 15, 8, 0, 0, Math.PI * 2)
  ctx.fill()

  // Rotate based on facing direction
  ctx.rotate(ROTATION_MAP[player.facing] || 0)

  // Body (white blocky chicken)
  ctx.fillStyle = COLORS.chicken.body
  ctx.fillRect(-12, -10, 24, 25)

  // Body shading
  ctx.fillStyle = COLORS.chicken.bodyShade
  ctx.fillRect(6, -10, 6, 25)

  // Head
  ctx.fillStyle = COLORS.chicken.body
  ctx.fillRect(-10, -22, 20, 14)

  // Head shading
  ctx.fillStyle = COLORS.chicken.bodyShade
  ctx.fillRect(5, -22, 5, 14)

  // Comb (red)
  ctx.fillStyle = COLORS.chicken.comb
  ctx.fillRect(-4, -30, 8, 10)
  ctx.fillRect(-8, -26, 4, 6)
  ctx.fillRect(4, -26, 4, 6)

  // Beak (orange)
  ctx.fillStyle = COLORS.chicken.beak
  ctx.fillRect(-3, -16, 6, 4)
  ctx.fillRect(-2, -12, 4, 3)

  // Wattle (red under beak)
  ctx.fillStyle = COLORS.chicken.comb
  ctx.fillRect(-2, -9, 4, 4)

  // Eyes
  ctx.fillStyle = COLORS.chicken.eye
  ctx.fillRect(-7, -20, 4, 4)
  ctx.fillRect(3, -20, 4, 4)

  // Eye highlights
  ctx.fillStyle = COLORS.chicken.eyeHighlight
  ctx.fillRect(-6, -19, 2, 2)
  ctx.fillRect(4, -19, 2, 2)

  // Wings
  ctx.fillStyle = COLORS.chicken.wing
  ctx.fillRect(-16, -5, 6, 15)
  ctx.fillRect(10, -5, 6, 15)

  // Feet (orange)
  ctx.fillStyle = COLORS.chicken.beak
  ctx.fillRect(-8, 14, 4, 6)
  ctx.fillRect(4, 14, 4, 6)

  // Toes
  ctx.fillRect(-10, 18, 8, 3)
  ctx.fillRect(2, 18, 8, 3)

  ctx.restore()
}

export function drawMiniChicken(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(-8, -8, 16, 18)
  ctx.fillStyle = '#E53935'
  ctx.fillRect(-3, -14, 6, 6)
  ctx.fillStyle = '#FF9800'
  ctx.fillRect(-2, -6, 4, 3)
}
