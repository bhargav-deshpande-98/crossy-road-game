interface GameOverScreenProps {
  score: number
  highScore: number
  onRestart: () => void
}

export default function GameOverScreen({ score, highScore, onRestart }: GameOverScreenProps) {
  return (
    <div className="absolute inset-0 bg-black/70 flex flex-col justify-center items-center z-50 gap-8">
      <h1 className="font-game text-5xl text-green-500 text-center drop-shadow-[4px_4px_0_#2E7D32]">
        💀 GAME OVER
      </h1>

      <div className="flex flex-col items-center gap-4">
        <h2 className="font-pixel text-xl text-white">
          SCORE: <span className="text-yellow-400">{score}</span>
        </h2>
        <h2 className="font-pixel text-xl text-white">
          HIGH: <span className="text-green-400">{highScore}</span>
        </h2>
      </div>

      <button onClick={onRestart} className="play-button">
        PLAY AGAIN
      </button>
    </div>
  )
}
