import { useRef, useState, useCallback, useEffect } from 'react'
import { useGameLoop, useGameInput, useCanvasSetup } from '@/hooks'
import {
  initializeGame,
  updateGame,
  movePlayer,
  renderGame,
  type GameData,
  type Direction,
} from '@/game'
import StartScreen from './StartScreen'
import GameOverScreen from './GameOverScreen'
import GameUI from './GameUI'

export default function GameCanvas() {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [gameData, setGameData] = useState<GameData | null>(null)
  const gameDataRef = useRef<GameData | null>(null)

  // Canvas setup
  const { width, height } = useCanvasSetup(canvasRef, containerRef)

  // Initialize game
  useEffect(() => {
    if (width > 0 && height > 0) {
      const initialData = initializeGame(width, height)
      setGameData(initialData)
      gameDataRef.current = initialData
    }
  }, [width, height])

  // Keep ref in sync with state
  useEffect(() => {
    gameDataRef.current = gameData
  }, [gameData])

  // Start game handler
  const handleStart = useCallback(() => {
    if (width > 0 && height > 0) {
      const newGame = initializeGame(width, height)
      newGame.gameState = 'playing'
      setGameData(newGame)
      gameDataRef.current = newGame
    }
  }, [width, height])

  // Move handler
  const handleMove = useCallback(
    (direction: Direction) => {
      if (!gameDataRef.current) return
      const updated = movePlayer(gameDataRef.current, direction, width)
      setGameData(updated)
      gameDataRef.current = updated
    },
    [width]
  )

  // Input handling
  useGameInput({
    onMove: handleMove,
    onStart: handleStart,
    isPlaying: gameData?.gameState === 'playing',
    canvasRef,
  })

  // Game loop callback
  const gameLoopCallback = useCallback(
    (dt: number) => {
      if (!gameDataRef.current || !canvasRef.current) return

      // Update game state
      const updated = updateGame(gameDataRef.current, dt, width, height)
      
      // Only update state if something changed
      if (updated !== gameDataRef.current) {
        setGameData(updated)
        gameDataRef.current = updated
      }

      // Render
      const ctx = canvasRef.current.getContext('2d')
      if (ctx) {
        renderGame(ctx, updated, width, height)
      }
    },
    [width, height]
  )

  // Run game loop
  useGameLoop(
    gameLoopCallback,
    gameData?.gameState === 'playing' || gameData?.gameState === 'gameover'
  )

  return (
    <div
      ref={containerRef}
      className="game-container relative w-screen h-screen max-w-[500px] max-h-[900px] overflow-hidden mx-auto"
    >
      <canvas
        ref={canvasRef}
        className="game-canvas w-full h-full block"
        style={{ imageRendering: 'pixelated' }}
      />

      {gameData && (
        <>
          <GameUI score={gameData.score} coins={gameData.coins} />

          {gameData.gameState === 'start' && <StartScreen onStart={handleStart} />}

          {gameData.gameState === 'gameover' && (
            <GameOverScreen
              score={gameData.score}
              highScore={gameData.highScore}
              onRestart={handleStart}
            />
          )}
        </>
      )}
    </div>
  )
}
