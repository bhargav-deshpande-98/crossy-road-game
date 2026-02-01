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
import { initAudio, playHopSound, playCoinSound, playScoreSound, playDeathSound, playSplashSound, playEagleSound, playHitSound } from '@/lib/sounds'

export default function GameCanvas() {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [gameData, setGameData] = useState<GameData | null>(null)
  const gameDataRef = useRef<GameData | null>(null)
  const prevScoreMilestoneRef = useRef<number>(0)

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
      initAudio()
      prevScoreMilestoneRef.current = 0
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
      const prev = gameDataRef.current
      const updated = movePlayer(prev, direction, width)
      // Play hop sound if a hop actually started
      if (updated.hop.isHopping && !prev.hop.isHopping) {
        playHopSound()
      }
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

      const prev = gameDataRef.current

      // Update game state
      const updated = updateGame(prev, dt, width, height)

      // Only update state if something changed
      if (updated !== prev) {
        // Detect game events by comparing state

        // Coin collected
        if (updated.coins > prev.coins) {
          playCoinSound()
        }

        // Score milestone every 5 points
        const currentMilestone = Math.floor(updated.score / 5)
        if (currentMilestone > prevScoreMilestoneRef.current && updated.score > 0) {
          prevScoreMilestoneRef.current = currentMilestone
          playScoreSound()
        }

        // Death — different sound per death type
        if (prev.gameState === 'playing' && updated.gameState === 'gameover' && updated.deathAnimation) {
          const reason = updated.deathAnimation.type
          if (reason === 'water') {
            playSplashSound()
            setTimeout(() => playDeathSound(), 150)
          } else if (reason === 'eagle') {
            playEagleSound()
            setTimeout(() => playDeathSound(), 200)
          } else if (reason === 'car' || reason === 'train') {
            playHitSound()
            setTimeout(() => playDeathSound(), 80)
          } else {
            playDeathSound()
          }
        }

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
