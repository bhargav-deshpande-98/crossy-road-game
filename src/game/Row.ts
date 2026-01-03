import { COLORS, TILE_SIZE, VEHICLE_COLORS, VEHICLE_SIZES, ROW_TYPES } from './constants'
import type { RowState, Obstacle, Item } from './types'
import type { RowType, VehicleType } from './constants'

// ============================================
// ROW CREATION
// ============================================

export function createRow(y: number, type: RowType, index: number, width: number): RowState {
  const row: RowState = {
    y,
    type,
    index,
    obstacles: [],
    items: [],
  }

  switch (type) {
    case 'grass':
      generateGrassContent(row, width)
      break
    case 'road':
      generateRoadContent(row, width)
      break
    case 'rail':
      generateRailContent(row, width)
      break
    case 'water':
      generateWaterContent(row, width)
      break
  }

  // Random coin spawn (10% chance, not on water)
  if (Math.random() < 0.1 && type !== 'water') {
    row.items.push({
      type: 'coin',
      x: Math.random() * (width - 100) + 50,
      collected: false,
    })
  }

  return row
}

function generateGrassContent(row: RowState, width: number) {
  // Trees as obstacles
  const numTrees = Math.floor(Math.random() * 4)
  for (let i = 0; i < numTrees; i++) {
    row.obstacles.push({
      type: 'tree',
      x: Math.random() * (width - 50) + 25,
      width: 40,
      solid: true,
    })
  }

  // Bushes (decorative)
  const numBushes = Math.floor(Math.random() * 3)
  for (let i = 0; i < numBushes; i++) {
    row.obstacles.push({
      type: 'bush',
      x: Math.random() * (width - 30) + 15,
      width: 25,
      solid: false,
    })
  }
}

function generateRoadContent(row: RowState, width: number) {
  row.direction = Math.random() < 0.5 ? 1 : -1
  row.speed = 1.5 + Math.random() * 2.5

  const numCars = 2 + Math.floor(Math.random() * 2)
  const spacing = width / numCars

  for (let i = 0; i < numCars; i++) {
    const carTypes: VehicleType[] = ['car', 'truck', 'bus']
    const carType = carTypes[Math.floor(Math.random() * carTypes.length)]
    const carWidth = VEHICLE_SIZES[carType]
    const carColor = VEHICLE_COLORS[Math.floor(Math.random() * VEHICLE_COLORS.length)]

    row.obstacles.push({
      type: carType,
      x: i * spacing + Math.random() * 50,
      width: carWidth,
      color: carColor,
      deadly: true,
    })
  }
}

function generateRailContent(row: RowState, _width: number) {
  row.trainTimer = 0
  row.trainWarning = false
  row.trainActive = false
  row.trainX = -200
  row.trainSpeed = 15
  row.direction = Math.random() < 0.5 ? 1 : -1
  row.nextTrainTime = 2000 + Math.random() * 3000
}

function generateWaterContent(row: RowState, width: number) {
  row.direction = Math.random() < 0.5 ? 1 : -1
  row.speed = 0.8 + Math.random() * 1

  const numLogs = 3 + Math.floor(Math.random() * 2)
  const spacing = width / numLogs

  for (let i = 0; i < numLogs; i++) {
    const isLilyPad = Math.random() < 0.3
    row.obstacles.push({
      type: isLilyPad ? 'lilypad' : 'log',
      x: i * spacing + Math.random() * 30,
      width: isLilyPad ? 35 : 60 + Math.random() * 40,
      platform: true,
    })
  }
}

// ============================================
// ROW UPDATE
// ============================================

export function updateRow(row: RowState, dt: number, width: number) {
  if (row.type === 'road') {
    for (const obs of row.obstacles) {
      obs.x += (row.speed || 0) * (row.direction || 1)

      // Wrap around
      if ((row.direction || 1) > 0 && obs.x > width + obs.width) {
        obs.x = -obs.width
      } else if ((row.direction || 1) < 0 && obs.x < -obs.width) {
        obs.x = width + obs.width
      }
    }
  }

  if (row.type === 'rail') {
    row.trainTimer = (row.trainTimer || 0) + dt

    if (!row.trainActive && (row.trainTimer || 0) > (row.nextTrainTime || 5000) - 1500) {
      row.trainWarning = true
    }

    if ((row.trainTimer || 0) > (row.nextTrainTime || 5000)) {
      row.trainActive = true
      row.trainWarning = false
      row.trainX = (row.direction || 1) > 0 ? -300 : width + 300
    }

    if (row.trainActive) {
      row.trainX = (row.trainX || 0) + (row.trainSpeed || 15) * (row.direction || 1)

      if (
        ((row.direction || 1) > 0 && (row.trainX || 0) > width + 300) ||
        ((row.direction || 1) < 0 && (row.trainX || 0) < -300)
      ) {
        row.trainActive = false
        row.trainTimer = 0
        row.nextTrainTime = 3000 + Math.random() * 4000
      }
    }
  }

  if (row.type === 'water') {
    for (const obs of row.obstacles) {
      obs.x += (row.speed || 0) * (row.direction || 1)

      // Wrap around
      if ((row.direction || 1) > 0 && obs.x > width + obs.width) {
        obs.x = -obs.width
      } else if ((row.direction || 1) < 0 && obs.x < -obs.width) {
        obs.x = width + obs.width
      }
    }
  }
}

// ============================================
// ROW DRAWING
// ============================================

export function drawRow(
  ctx: CanvasRenderingContext2D,
  row: RowState,
  offsetY: number,
  width: number,
  height: number
) {
  const screenY = row.y - offsetY

  // Don't draw if off screen
  if (screenY > height + TILE_SIZE || screenY < -TILE_SIZE * 2) return

  switch (row.type) {
    case 'grass':
      drawGrassRow(ctx, row, screenY, width)
      break
    case 'road':
      drawRoadRow(ctx, row, screenY, width)
      break
    case 'rail':
      drawRailRow(ctx, row, screenY, width)
      break
    case 'water':
      drawWaterRow(ctx, row, screenY, width)
      break
  }

  // Draw coins
  for (const item of row.items) {
    if (item.type === 'coin' && !item.collected) {
      drawCoin(ctx, item.x, screenY)
    }
  }
}

function drawGrassRow(ctx: CanvasRenderingContext2D, row: RowState, screenY: number, width: number) {
  // Base grass
  const grassColor = row.index % 2 === 0 ? COLORS.grass.light[0] : COLORS.grass.dark[0]
  ctx.fillStyle = grassColor
  ctx.fillRect(0, screenY - TILE_SIZE / 2, width, TILE_SIZE)

  // Grass stripes
  const stripeColor = row.index % 2 === 0 ? COLORS.grass.light[1] : COLORS.grass.dark[1]
  ctx.fillStyle = stripeColor
  for (let x = 0; x < width; x += 20) {
    if ((x / 20 + row.index) % 2 === 0) {
      ctx.fillRect(x, screenY - TILE_SIZE / 2, 10, TILE_SIZE)
    }
  }

  // Draw obstacles (trees, bushes)
  for (const obs of row.obstacles) {
    if (obs.type === 'tree') {
      drawTree(ctx, obs.x, screenY)
    } else if (obs.type === 'bush') {
      drawBush(ctx, obs.x, screenY)
    }
  }
}

function drawTree(ctx: CanvasRenderingContext2D, x: number, y: number) {
  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'
  ctx.beginPath()
  ctx.ellipse(x, y + 15, 20, 10, 0, 0, Math.PI * 2)
  ctx.fill()

  // Trunk
  ctx.fillStyle = COLORS.tree.trunk[0]
  ctx.fillRect(x - 6, y - 20, 12, 35)
  ctx.fillStyle = COLORS.tree.trunk[1]
  ctx.fillRect(x + 2, y - 20, 4, 35)

  // Foliage layers
  ctx.fillStyle = COLORS.tree.foliage[0]
  ctx.beginPath()
  ctx.moveTo(x, y - 60)
  ctx.lineTo(x - 22, y - 20)
  ctx.lineTo(x + 22, y - 20)
  ctx.fill()

  ctx.fillStyle = COLORS.tree.foliage[1]
  ctx.beginPath()
  ctx.moveTo(x, y - 75)
  ctx.lineTo(x - 18, y - 40)
  ctx.lineTo(x + 18, y - 40)
  ctx.fill()

  ctx.fillStyle = COLORS.tree.foliage[2]
  ctx.beginPath()
  ctx.moveTo(x, y - 85)
  ctx.lineTo(x - 12, y - 60)
  ctx.lineTo(x + 12, y - 60)
  ctx.fill()
}

function drawBush(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = '#558B2F'
  ctx.beginPath()
  ctx.arc(x, y - 5, 12, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#689F38'
  ctx.beginPath()
  ctx.arc(x - 5, y - 8, 8, 0, Math.PI * 2)
  ctx.fill()
}

function drawRoadRow(ctx: CanvasRenderingContext2D, row: RowState, screenY: number, width: number) {
  // Asphalt
  ctx.fillStyle = COLORS.road.base[0]
  ctx.fillRect(0, screenY - TILE_SIZE / 2, width, TILE_SIZE)

  // Road edge lines
  ctx.fillStyle = COLORS.road.edge
  ctx.fillRect(0, screenY - TILE_SIZE / 2, width, 3)
  ctx.fillRect(0, screenY + TILE_SIZE / 2 - 3, width, 3)

  // Center dashes
  ctx.fillStyle = COLORS.road.line
  for (let x = 0; x < width; x += 40) {
    ctx.fillRect(x, screenY - 2, 20, 4)
  }

  // Draw vehicles
  for (const obs of row.obstacles) {
    drawVehicle(ctx, obs, screenY, row.direction || 1)
  }
}

function drawVehicle(
  ctx: CanvasRenderingContext2D,
  obs: Obstacle,
  y: number,
  direction: number
) {
  const x = obs.x
  const facing = direction > 0

  ctx.save()
  ctx.translate(x, y)
  if (!facing) ctx.scale(-1, 1)

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
  ctx.beginPath()
  ctx.ellipse(0, 15, obs.width / 2, 8, 0, 0, Math.PI * 2)
  ctx.fill()

  if (obs.type === 'car') {
    // Car body
    ctx.fillStyle = obs.color || '#E53935'
    ctx.fillRect(-20, -15, 40, 25)

    // Car roof
    ctx.fillRect(-12, -25, 24, 12)

    // Windshield
    ctx.fillStyle = '#81D4FA'
    ctx.fillRect(8, -23, 8, 8)
    ctx.fillRect(-16, -23, 8, 8)

    // Headlights
    ctx.fillStyle = '#FFEB3B'
    ctx.fillRect(18, -10, 4, 6)
    ctx.fillRect(18, 2, 4, 6)

    // Taillights
    ctx.fillStyle = '#E53935'
    ctx.fillRect(-22, -8, 3, 4)
    ctx.fillRect(-22, 2, 3, 4)

    // Wheels
    ctx.fillStyle = '#212121'
    ctx.fillRect(-18, 8, 10, 6)
    ctx.fillRect(8, 8, 10, 6)
  } else if (obs.type === 'truck') {
    // Truck cab
    ctx.fillStyle = obs.color || '#1E88E5'
    ctx.fillRect(15, -18, 20, 28)
    ctx.fillRect(18, -25, 14, 8)

    // Truck bed
    ctx.fillStyle = '#757575'
    ctx.fillRect(-35, -15, 50, 25)

    // Windshield
    ctx.fillStyle = '#81D4FA'
    ctx.fillRect(28, -22, 5, 10)

    // Headlights
    ctx.fillStyle = '#FFEB3B'
    ctx.fillRect(33, -10, 4, 6)

    // Wheels
    ctx.fillStyle = '#212121'
    ctx.fillRect(-30, 8, 12, 7)
    ctx.fillRect(-10, 8, 12, 7)
    ctx.fillRect(20, 8, 12, 7)
  } else if (obs.type === 'bus') {
    // Bus body
    ctx.fillStyle = obs.color || '#FDD835'
    ctx.fillRect(-45, -18, 90, 28)

    // Windows
    ctx.fillStyle = '#81D4FA'
    for (let wx = -35; wx < 35; wx += 15) {
      ctx.fillRect(wx, -15, 10, 12)
    }

    // Wheels
    ctx.fillStyle = '#212121'
    ctx.fillRect(-40, 8, 12, 7)
    ctx.fillRect(28, 8, 12, 7)
  }

  ctx.restore()
}

function drawRailRow(ctx: CanvasRenderingContext2D, row: RowState, screenY: number, width: number) {
  // Rail bed
  ctx.fillStyle = COLORS.rail.bed[0]
  ctx.fillRect(0, screenY - TILE_SIZE / 2, width, TILE_SIZE)

  // Gravel texture
  ctx.fillStyle = COLORS.rail.bed[1]
  for (let x = 0; x < width; x += 8) {
    if (Math.random() < 0.5) {
      ctx.fillRect(x, screenY - 20 + Math.random() * 40, 4, 4)
    }
  }

  // Rails
  ctx.fillStyle = COLORS.rail.metal
  ctx.fillRect(0, screenY - 15, width, 5)
  ctx.fillRect(0, screenY + 10, width, 5)

  // Railroad ties
  ctx.fillStyle = COLORS.rail.tie
  for (let x = 0; x < width; x += 25) {
    ctx.fillRect(x, screenY - 20, 8, 40)
  }

  // Warning lights
  if (row.trainWarning) {
    const flash = Math.floor(Date.now() / 200) % 2
    ctx.fillStyle = flash ? '#FF0000' : '#880000'
    ctx.beginPath()
    ctx.arc(30, screenY - 30, 8, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(width - 30, screenY - 30, 8, 0, Math.PI * 2)
    ctx.fill()

    // Warning pole
    ctx.fillStyle = '#FFD600'
    ctx.fillRect(25, screenY - 50, 10, 25)
    ctx.fillRect(width - 35, screenY - 50, 10, 25)
  }

  // Draw train if active
  if (row.trainActive) {
    drawTrain(ctx, row.trainX || 0, screenY, row.direction || 1)
  }
}

function drawTrain(ctx: CanvasRenderingContext2D, x: number, y: number, direction: number) {
  ctx.save()
  ctx.translate(x, y)
  if (direction < 0) ctx.scale(-1, 1)

  // Locomotive
  ctx.fillStyle = '#D32F2F'
  ctx.fillRect(-80, -30, 80, 50)

  // Locomotive front
  ctx.fillStyle = '#B71C1C'
  ctx.fillRect(-10, -25, 30, 40)

  // Chimney
  ctx.fillStyle = '#212121'
  ctx.fillRect(-60, -45, 15, 18)

  // Windows
  ctx.fillStyle = '#FFEB3B'
  ctx.fillRect(-70, -22, 15, 12)
  ctx.fillRect(-50, -22, 15, 12)

  // Headlight
  ctx.fillStyle = '#FFEB3B'
  ctx.beginPath()
  ctx.arc(15, -10, 8, 0, Math.PI * 2)
  ctx.fill()

  // Wheels
  ctx.fillStyle = '#212121'
  ctx.beginPath()
  ctx.arc(-60, 15, 12, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(-30, 15, 12, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(0, 15, 12, 0, Math.PI * 2)
  ctx.fill()

  // Train cars
  for (let i = 0; i < 4; i++) {
    const carX = -120 - i * 70
    ctx.fillStyle = i % 2 === 0 ? '#1565C0' : '#2E7D32'
    ctx.fillRect(carX, -25, 60, 40)

    ctx.fillStyle = '#212121'
    ctx.beginPath()
    ctx.arc(carX + 15, 15, 10, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(carX + 45, 15, 10, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.restore()
}

function drawWaterRow(ctx: CanvasRenderingContext2D, row: RowState, screenY: number, width: number) {
  // Water base
  ctx.fillStyle = COLORS.water.light[0]
  ctx.fillRect(0, screenY - TILE_SIZE / 2, width, TILE_SIZE)

  // Water waves
  const time = Date.now() / 500
  ctx.fillStyle = COLORS.water.light[1]
  for (let x = 0; x < width; x += 30) {
    const waveOffset = Math.sin(time + x * 0.1) * 3
    ctx.fillRect(x, screenY - 10 + waveOffset, 15, 4)
  }

  // Darker depth
  ctx.fillStyle = COLORS.water.dark[0]
  ctx.globalAlpha = 0.3
  ctx.fillRect(0, screenY + 10, width, TILE_SIZE / 2 - 10)
  ctx.globalAlpha = 1

  // Draw platforms (logs, lily pads)
  for (const obs of row.obstacles) {
    if (obs.type === 'log') {
      drawLog(ctx, obs.x, screenY, obs.width)
    } else if (obs.type === 'lilypad') {
      drawLilyPad(ctx, obs.x, screenY, row.index)
    }
  }
}

function drawLog(ctx: CanvasRenderingContext2D, x: number, y: number, width: number) {
  // Shadow in water
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'
  ctx.fillRect(x - width / 2 + 3, y + 3, width, 20)

  // Log body
  ctx.fillStyle = COLORS.wood[0]
  ctx.fillRect(x - width / 2, y - 8, width, 20)

  // Log shading
  ctx.fillStyle = COLORS.wood[1]
  ctx.fillRect(x - width / 2, y + 5, width, 7)

  // Bark texture
  ctx.fillStyle = COLORS.wood[2]
  for (let lx = x - width / 2 + 5; lx < x + width / 2 - 5; lx += 12) {
    ctx.fillRect(lx, y - 5, 3, 14)
  }

  // End rings
  ctx.fillStyle = '#D7CCC8'
  ctx.beginPath()
  ctx.ellipse(x - width / 2, y + 2, 5, 10, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(x + width / 2, y + 2, 5, 10, 0, 0, Math.PI * 2)
  ctx.fill()
}

function drawLilyPad(ctx: CanvasRenderingContext2D, x: number, y: number, rowIndex: number) {
  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'
  ctx.beginPath()
  ctx.ellipse(x + 2, y + 5, 18, 12, 0, 0, Math.PI * 2)
  ctx.fill()

  // Lily pad
  ctx.fillStyle = COLORS.lilyPad[0]
  ctx.beginPath()
  ctx.ellipse(x, y, 18, 12, 0, 0, Math.PI * 2)
  ctx.fill()

  // Notch
  ctx.fillStyle = COLORS.water.light[0]
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x + 18, y - 5)
  ctx.lineTo(x + 18, y + 5)
  ctx.fill()

  // Veins
  ctx.strokeStyle = COLORS.lilyPad[2]
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x - 15, y - 3)
  ctx.moveTo(x, y)
  ctx.lineTo(x - 12, y + 6)
  ctx.moveTo(x, y)
  ctx.lineTo(x - 8, y - 8)
  ctx.stroke()

  // Flower (sometimes)
  if (rowIndex % 3 === 0) {
    ctx.fillStyle = '#F8BBD9'
    ctx.beginPath()
    ctx.arc(x - 5, y - 5, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#FFEB3B'
    ctx.beginPath()
    ctx.arc(x - 5, y - 5, 2, 0, Math.PI * 2)
    ctx.fill()
  }
}

function drawCoin(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const bounce = Math.sin(Date.now() / 200) * 3
  const rotation = Date.now() / 500

  ctx.save()
  ctx.translate(x, y - 20 + bounce)

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
  ctx.beginPath()
  ctx.ellipse(0, 20 - bounce, 10, 5, 0, 0, Math.PI * 2)
  ctx.fill()

  // Coin body with "3D" effect
  const scaleX = Math.cos(rotation)
  ctx.scale(Math.abs(scaleX) * 0.5 + 0.5, 1)

  // Outer ring
  ctx.fillStyle = COLORS.coin.outer
  ctx.beginPath()
  ctx.arc(0, 0, 14, 0, Math.PI * 2)
  ctx.fill()

  // Inner gold
  ctx.fillStyle = COLORS.coin.inner
  ctx.beginPath()
  ctx.arc(0, 0, 11, 0, Math.PI * 2)
  ctx.fill()

  // "C" letter
  ctx.fillStyle = COLORS.coin.letter
  ctx.font = 'bold 14px Arial'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('C', 0, 1)

  // Shine
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
  ctx.beginPath()
  ctx.arc(-3, -4, 4, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

export function getNextRowType(index: number): RowType {
  return ROW_TYPES[index % ROW_TYPES.length]
}
