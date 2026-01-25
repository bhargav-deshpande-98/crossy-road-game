import type { RowType } from './constants'

export type Direction = 'up' | 'down' | 'left' | 'right'

export type GameState = 'start' | 'playing' | 'gameover'

export type DeathReason = 'car' | 'train' | 'water' | 'eagle' | 'behind'

export interface Position {
  x: number
  y: number
}

export interface PlayerState {
  x: number
  y: number
  targetX: number
  targetY: number
  facing: Direction
  isAlive: boolean
  onLog: Obstacle | null
}

export interface Obstacle {
  type: string
  x: number
  width: number
  solid?: boolean
  deadly?: boolean
  platform?: boolean
  color?: string
}

export interface Item {
  type: 'coin'
  x: number
  collected: boolean
}

export interface RowState {
  y: number
  type: RowType
  index: number
  obstacles: Obstacle[]
  items: Item[]
  direction?: number
  speed?: number
  // Train-specific
  trainTimer?: number
  trainWarning?: boolean
  trainActive?: boolean
  trainX?: number
  trainSpeed?: number
  nextTrainTime?: number
}

export interface EagleState {
  x: number
  y: number
  targetX: number
  targetY: number
  hasGrabbed: boolean
  phase: 'approaching' | 'ascending'
}

export interface DeathAnimation {
  type: DeathReason
  startTime: number
  duration: number
}

export interface HopState {
  isHopping: boolean
  startTime: number
  startPos: Position
  endPos: Position
}

export interface GameData {
  gameState: GameState
  player: PlayerState | null
  rows: RowState[]
  score: number
  highScore: number
  coins: number
  cameraY: number
  lastMoveTime: number
  eagle: EagleState | null
  hop: HopState
  deathAnimation: DeathAnimation | null
  rowCounter: number
}

export interface TouchState {
  startX: number
  startY: number
  startTime: number
}
