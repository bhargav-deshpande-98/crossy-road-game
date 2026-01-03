import { useEffect, useCallback, useRef } from 'react'
import type { Direction, TouchState } from '@/game/types'

interface UseGameInputProps {
  onMove: (direction: Direction) => void
  onStart: () => void
  isPlaying: boolean
  canvasRef: React.RefObject<HTMLCanvasElement>
}

export function useGameInput({ onMove, onStart, isPlaying, canvasRef }: UseGameInputProps) {
  const touchState = useRef<TouchState>({ startX: 0, startY: 0, startTime: 0 })

  // Keyboard controls
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isPlaying) {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault()
          onStart()
        }
        return
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault()
          onMove('up')
          break
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault()
          onMove('down')
          break
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault()
          onMove('left')
          break
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault()
          onMove('right')
          break
        case ' ':
          e.preventDefault()
          onMove('up')
          break
      }
    },
    [isPlaying, onMove, onStart]
  )

  // Touch controls
  const handleTouchStart = useCallback((e: TouchEvent) => {
    e.preventDefault()
    const touch = e.touches[0]
    touchState.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      startTime: Date.now(),
    }
  }, [])

  const handleTouchEnd = useCallback(
    (e: TouchEvent) => {
      e.preventDefault()

      if (!isPlaying) return

      const touch = e.changedTouches[0]
      const dx = touch.clientX - touchState.current.startX
      const dy = touch.clientY - touchState.current.startY
      const dist = Math.sqrt(dx * dx + dy * dy)
      const duration = Date.now() - touchState.current.startTime

      if (dist < 20 && duration < 300) {
        // Tap - move forward
        onMove('up')
      } else if (dist > 30) {
        // Swipe
        if (Math.abs(dx) > Math.abs(dy)) {
          onMove(dx > 0 ? 'right' : 'left')
        } else {
          onMove(dy > 0 ? 'down' : 'up')
        }
      }
    },
    [isPlaying, onMove]
  )

  // Mouse click
  const handleClick = useCallback(() => {
    if (isPlaying) {
      onMove('up')
    }
  }, [isPlaying, onMove])

  // Set up event listeners
  useEffect(() => {
    const canvas = canvasRef.current
    
    document.addEventListener('keydown', handleKeyDown)
    
    if (canvas) {
      canvas.addEventListener('touchstart', handleTouchStart, { passive: false })
      canvas.addEventListener('touchend', handleTouchEnd, { passive: false })
      canvas.addEventListener('click', handleClick)
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      
      if (canvas) {
        canvas.removeEventListener('touchstart', handleTouchStart)
        canvas.removeEventListener('touchend', handleTouchEnd)
        canvas.removeEventListener('click', handleClick)
      }
    }
  }, [canvasRef, handleKeyDown, handleTouchStart, handleTouchEnd, handleClick])
}
