import { useEffect, useState, useCallback, RefObject } from 'react'

interface CanvasDimensions {
  width: number
  height: number
  scale: number
}

export function useCanvasSetup(
  canvasRef: RefObject<HTMLCanvasElement>,
  containerRef: RefObject<HTMLDivElement>
): CanvasDimensions {
  const [dimensions, setDimensions] = useState<CanvasDimensions>({
    width: 0,
    height: 0,
    scale: 1,
  })

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current
    const container = containerRef.current

    if (!canvas || !container) {
      return
    }

    const dpr = window.devicePixelRatio || 1
    const rect = container.getBoundingClientRect()

    // Only update if dimensions actually changed
    if (rect.width === 0 || rect.height === 0) {
      return
    }

    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr

    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.scale(dpr, dpr)
    }

    setDimensions({
      width: rect.width,
      height: rect.height,
      scale: dpr,
    })
  }, [canvasRef, containerRef])

  useEffect(() => {
    // Initial setup with a slight delay to ensure DOM is ready
    const timer = setTimeout(setupCanvas, 0)

    const handleResize = () => {
      setupCanvas()
    }

    window.addEventListener('resize', handleResize)

    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', handleResize)
    }
  }, [setupCanvas])

  return dimensions
}
