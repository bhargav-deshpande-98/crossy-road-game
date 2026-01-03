import { EAGLE_SPEED } from './constants'
import type { EagleState } from './types'
import { drawMiniChicken } from './Player'

export function createEagle(targetX: number, targetY: number): EagleState {
  return {
    x: targetX - 200,
    y: targetY - 300,
    targetX,
    targetY,
    hasGrabbed: false,
    phase: 'approaching',
  }
}

export function updateEagle(eagle: EagleState): EagleState {
  if (eagle.phase === 'approaching') {
    const newX = eagle.x + (eagle.targetX - eagle.x) * 0.08
    const newY = eagle.y + (eagle.targetY - eagle.y) * 0.08

    const hasGrabbed =
      Math.abs(newX - eagle.targetX) < 20 && Math.abs(newY - eagle.targetY) < 20

    return {
      ...eagle,
      x: newX,
      y: newY,
      hasGrabbed,
      phase: hasGrabbed ? 'ascending' : 'approaching',
    }
  } else if (eagle.phase === 'ascending') {
    return {
      ...eagle,
      y: eagle.y - EAGLE_SPEED,
    }
  }

  return eagle
}

export function drawEagle(
  ctx: CanvasRenderingContext2D,
  eagle: EagleState,
  offsetY: number,
  showChicken: boolean
) {
  const screenY = eagle.y - offsetY

  ctx.save()
  ctx.translate(eagle.x, screenY)

  // Wing flap animation
  const flapAngle = Math.sin(Date.now() / 100) * 0.3

  // Body
  ctx.fillStyle = '#5D4037'
  ctx.beginPath()
  ctx.ellipse(0, 0, 30, 20, 0, 0, Math.PI * 2)
  ctx.fill()

  // Head
  ctx.fillStyle = '#F5F5F5'
  ctx.beginPath()
  ctx.arc(25, -5, 15, 0, Math.PI * 2)
  ctx.fill()

  // Beak
  ctx.fillStyle = '#FF9800'
  ctx.beginPath()
  ctx.moveTo(38, -5)
  ctx.lineTo(50, 0)
  ctx.lineTo(38, 5)
  ctx.fill()

  // Eye
  ctx.fillStyle = '#000'
  ctx.beginPath()
  ctx.arc(30, -8, 3, 0, Math.PI * 2)
  ctx.fill()

  // Wings
  ctx.save()
  ctx.rotate(flapAngle)
  ctx.fillStyle = '#4E342E'
  ctx.beginPath()
  ctx.ellipse(-10, -15, 40, 15, -0.3, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  ctx.save()
  ctx.rotate(-flapAngle)
  ctx.fillStyle = '#4E342E'
  ctx.beginPath()
  ctx.ellipse(-10, 15, 40, 15, 0.3, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // Talons
  ctx.fillStyle = '#FF9800'
  ctx.fillRect(-5, 15, 4, 15)
  ctx.fillRect(5, 15, 4, 15)

  // If grabbed chicken, draw it in talons
  if (eagle.hasGrabbed && showChicken) {
    ctx.save()
    ctx.translate(0, 25)
    ctx.scale(0.7, 0.7)
    drawMiniChicken(ctx)
    ctx.restore()
  }

  ctx.restore()
}
