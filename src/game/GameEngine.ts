import { TILE_SIZE, HOP_DURATION, IDLE_TIMEOUT, ROW_TYPES } from './constants'
import type { GameData, Direction, DeathReason, RowState } from './types'
import { createPlayer, drawPlayer } from './Player'
import { createRow, updateRow, drawRow, getNextRowType } from './Row'
import { createEagle, updateEagle, drawEagle } from './Eagle'

// Flutter Bridge type definition
declare global {
  interface Window {
    FlutterBridge?: {
      postMessage: (message: string) => void
    }
  }
}

// ============================================
// GAME INITIALIZATION
// ============================================

export function initializeGame(width: number, height: number): GameData {
  const playerStartY = height - 100
  const player = createPlayer(width / 2, playerStartY)

  // Initialize rows
  const rows: RowState[] = []
  for (let i = -5; i < 30; i++) {
    const rowType = i < 0 ? 'grass' : ROW_TYPES[i % ROW_TYPES.length]
    rows.push(createRow(height - 100 - i * TILE_SIZE, rowType, i, width))
  }

  return {
    gameState: 'start',
    player,
    rows,
    score: 0,
    highScore: parseInt(localStorage.getItem('crossyHighScore') || '0'),
    coins: 0,
    cameraY: 0,
    lastMoveTime: Date.now(),
    eagle: null,
    hop: {
      isHopping: false,
      startTime: 0,
      startPos: { x: 0, y: 0 },
      endPos: { x: 0, y: 0 },
    },
    deathAnimation: null,
    rowCounter: 30,  // Start after initial rows
  }
}

// ============================================
// PLAYER MOVEMENT
// ============================================

export function movePlayer(gameData: GameData, direction: Direction, width: number): GameData {
  if (gameData.gameState !== 'playing' || gameData.hop.isHopping || !gameData.player?.isAlive) {
    return gameData
  }

  const player = gameData.player
  const startPos = { x: player.x, y: player.y }
  const endPos = { x: player.x, y: player.y }

  switch (direction) {
    case 'up':
      endPos.y -= TILE_SIZE
      break
    case 'down':
      endPos.y += TILE_SIZE
      break
    case 'left':
      endPos.x -= TILE_SIZE
      break
    case 'right':
      endPos.x += TILE_SIZE
      break
  }

  // Boundary check
  endPos.x = Math.max(25, Math.min(width - 25, endPos.x))

  // Check for tree collision at target position
  const targetRow = gameData.rows.find((r) => Math.abs(r.y - endPos.y) < TILE_SIZE / 2)
  if (targetRow && targetRow.type === 'grass') {
    for (const obs of targetRow.obstacles) {
      if (obs.solid && Math.abs(obs.x - endPos.x) < 25) {
        return gameData // Can't move - tree in the way
      }
    }
  }

  // Update score if moving forward
  let newScore = gameData.score
  if (direction === 'up') {
    newScore = Math.max(
      gameData.score,
      Math.floor((player.y - endPos.y + gameData.score * TILE_SIZE) / TILE_SIZE)
    )
  }

  return {
    ...gameData,
    player: {
      ...player,
      facing: direction,
    },
    score: newScore,
    lastMoveTime: Date.now(),
    eagle: null, // Cancel eagle if moving
    hop: {
      isHopping: true,
      startTime: Date.now(),
      startPos,
      endPos,
    },
  }
}

// ============================================
// GAME UPDATE
// ============================================

export function updateGame(gameData: GameData, dt: number, width: number, height: number): GameData {
  if (gameData.gameState !== 'playing' || !gameData.player) {
    return gameData
  }

  let updatedData = { ...gameData }
  let player = { ...gameData.player }

  // Update hop animation
  if (updatedData.hop.isHopping) {
    const progress = (Date.now() - updatedData.hop.startTime) / HOP_DURATION
    if (progress >= 1) {
      player.x = updatedData.hop.endPos.x
      player.y = updatedData.hop.endPos.y
      updatedData.hop = { ...updatedData.hop, isHopping: false }
    } else {
      player.x =
        updatedData.hop.startPos.x +
        (updatedData.hop.endPos.x - updatedData.hop.startPos.x) * progress
      player.y =
        updatedData.hop.startPos.y +
        (updatedData.hop.endPos.y - updatedData.hop.startPos.y) * progress
    }
  }

  // Update camera to follow player
  const targetCameraY = player.y - height * 0.65
  updatedData.cameraY += (targetCameraY - updatedData.cameraY) * 0.1

  // Update rows
  const updatedRows = updatedData.rows.map((row) => {
    const newRow = { ...row }
    updateRow(newRow, dt, width)
    return newRow
  })

  // Generate new rows as needed
  const topRowY = Math.min(...updatedRows.map((r) => r.y))
  if (topRowY > updatedData.cameraY - height) {
    const newIndex = updatedData.rowCounter
    const newY = topRowY - TILE_SIZE
    const rowType = getNextRowType(newIndex)
    updatedRows.push(createRow(newY, rowType, newIndex, width))
    updatedRows.shift() // Remove oldest row
    updatedData.rowCounter = newIndex + 1  // Increment counter for next row
  }

  updatedData.rows = updatedRows

  // Check for collisions
  const collisionResult = checkCollisions(updatedData, player, width)
  if (collisionResult.death) {
    return triggerGameOver(updatedData, collisionResult.death)
  }
  player = collisionResult.player
  updatedData.coins = collisionResult.coins

  // Check for idle timeout (eagle)
  if (Date.now() - updatedData.lastMoveTime > IDLE_TIMEOUT && !updatedData.eagle) {
    updatedData.eagle = createEagle(player.x, player.y)
  }

  // Update eagle
  if (updatedData.eagle) {
    updatedData.eagle = updateEagle(updatedData.eagle)
    if (updatedData.eagle.hasGrabbed) {
      player.x = updatedData.eagle.x
      player.y = updatedData.eagle.y + 25

      if (updatedData.eagle.y < updatedData.cameraY - 200) {
        return triggerGameOver(updatedData, 'eagle')
      }
    }
  }

  // Check if player fell behind camera
  if (player.y > updatedData.cameraY + height + 50) {
    return triggerGameOver(updatedData, 'behind')
  }

  updatedData.player = player
  return updatedData
}

// ============================================
// COLLISION DETECTION
// ============================================

interface CollisionResult {
  player: typeof initializeGame extends (...args: any[]) => { player: infer P } ? NonNullable<P> : never
  coins: number
  death: DeathReason | null
}

function checkCollisions(
  gameData: GameData,
  player: NonNullable<GameData['player']>,
  _width: number
): CollisionResult {
  let coins = gameData.coins
  let updatedPlayer = { ...player }

  const currentRow = gameData.rows.find((r) => Math.abs(r.y - player.y) < TILE_SIZE / 2)
  if (!currentRow) {
    return { player: updatedPlayer, coins, death: null }
  }

  // Check coin collection
  for (const item of currentRow.items) {
    if (item.type === 'coin' && !item.collected) {
      if (Math.abs(item.x - player.x) < 25) {
        item.collected = true
        coins++
      }
    }
  }

  // Road collision
  if (currentRow.type === 'road') {
    for (const obs of currentRow.obstacles) {
      if (obs.deadly) {
        const carLeft = obs.x - obs.width / 2
        const carRight = obs.x + obs.width / 2
        const playerLeft = player.x - 15
        const playerRight = player.x + 15

        if (playerRight > carLeft && playerLeft < carRight) {
          return { player: updatedPlayer, coins, death: 'car' }
        }
      }
    }
  }

  // Train collision
  if (currentRow.type === 'rail' && currentRow.trainActive) {
    const trainLeft = (currentRow.trainX || 0) - 150
    const trainRight = (currentRow.trainX || 0) + 50
    const playerLeft = player.x - 15
    const playerRight = player.x + 15

    if (playerRight > trainLeft && playerLeft < trainRight) {
      return { player: updatedPlayer, coins, death: 'train' }
    }
  }

  // Water/log collision
  if (currentRow.type === 'water') {
    let onPlatform = false
    updatedPlayer.onLog = null

    for (const obs of currentRow.obstacles) {
      if (obs.platform) {
        const platLeft = obs.x - obs.width / 2
        const platRight = obs.x + obs.width / 2

        if (player.x > platLeft && player.x < platRight) {
          onPlatform = true
          updatedPlayer.onLog = obs

          // Move with platform
          if (!gameData.hop.isHopping) {
            updatedPlayer.x += (currentRow.speed || 0) * (currentRow.direction || 1)
          }
          break
        }
      }
    }

    if (!onPlatform && !gameData.hop.isHopping) {
      return { player: updatedPlayer, coins, death: 'water' }
    }
  }

  return { player: updatedPlayer, coins, death: null }
}

// ============================================
// GAME OVER
// ============================================

function triggerGameOver(gameData: GameData, reason: DeathReason): GameData {
  const newHighScore = Math.max(gameData.score, gameData.highScore)
  localStorage.setItem('crossyHighScore', newHighScore.toString())

  // Notify Flutter app about game end
  if (window.FlutterBridge) {
    window.FlutterBridge.postMessage(JSON.stringify({
      event: 'gameEnd',
      score: gameData.score,
      highScore: newHighScore,
      deathReason: reason
    }))
  }

  return {
    ...gameData,
    gameState: 'gameover',
    highScore: newHighScore,
    player: gameData.player ? { ...gameData.player, isAlive: false } : null,
    deathAnimation: {
      type: reason,
      startTime: Date.now(),
      duration: 1000,
    },
  }
}

// ============================================
// RENDERING
// ============================================

export function renderGame(
  ctx: CanvasRenderingContext2D,
  gameData: GameData,
  width: number,
  height: number
) {
  // Clear canvas
  ctx.fillStyle = '#87CEEB'
  ctx.fillRect(0, 0, width, height)

  // Draw rows (back to front)
  const sortedRows = [...gameData.rows].sort((a, b) => b.y - a.y)
  for (const row of sortedRows) {
    drawRow(ctx, row, gameData.cameraY, width, height)
  }

  // Draw player
  if (gameData.player && gameData.player.isAlive) {
    drawPlayer(
      ctx,
      gameData.player,
      gameData.cameraY,
      gameData.hop.isHopping,
      gameData.hop.startTime
    )
  }

  // Draw death animation
  if (gameData.deathAnimation && gameData.player) {
    drawDeathAnimation(ctx, gameData.deathAnimation, gameData.player, gameData.cameraY)
  }

  // Draw eagle
  if (gameData.eagle) {
    drawEagle(ctx, gameData.eagle, gameData.cameraY, !!gameData.player)
  }
}

function drawDeathAnimation(
  ctx: CanvasRenderingContext2D,
  animation: NonNullable<GameData['deathAnimation']>,
  player: NonNullable<GameData['player']>,
  cameraY: number
) {
  const progress = (Date.now() - animation.startTime) / animation.duration
  if (progress > 1) return

  const screenY = player.y - cameraY

  ctx.save()
  ctx.translate(player.x, screenY)

  if (animation.type === 'car' || animation.type === 'train') {
    // Splat animation
    ctx.globalAlpha = 1 - progress
    ctx.fillStyle = '#FFFFFF'
    ctx.beginPath()
    ctx.ellipse(0, 0, 30 + progress * 20, 10, 0, 0, Math.PI * 2)
    ctx.fill()

    // Feathers
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2
      const dist = progress * 50
      ctx.fillStyle = '#FFFFFF'
      ctx.beginPath()
      ctx.ellipse(
        Math.cos(angle) * dist,
        Math.sin(angle) * dist - progress * 30,
        5,
        3,
        angle,
        0,
        Math.PI * 2
      )
      ctx.fill()
    }
  } else if (animation.type === 'water') {
    // Splash animation
    ctx.globalAlpha = 1 - progress
    ctx.fillStyle = '#81D4FA'
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2
      const dist = progress * 40
      ctx.beginPath()
      ctx.ellipse(
        Math.cos(angle) * dist,
        Math.sin(angle) * dist * 0.5 - progress * 20,
        8 - progress * 5,
        8 - progress * 5,
        0,
        0,
        Math.PI * 2
      )
      ctx.fill()
    }
  }

  ctx.restore()
}
