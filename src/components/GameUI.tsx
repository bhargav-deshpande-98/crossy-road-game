interface GameUIProps {
  score: number
  coins: number
}

export default function GameUI({ score, coins }: GameUIProps) {
  return (
    <div className="absolute top-0 left-0 right-0 p-5 flex justify-between items-start pointer-events-none z-10">
      {/* Score */}
      <div className="score-display">{score}</div>

      {/* Coins */}
      <div className="coin-display flex items-center gap-2">
        <div className="w-6 h-6 bg-yellow-400 rounded-full border-2 border-orange-500 flex items-center justify-center text-xs text-red-600 font-bold">
          C
        </div>
        <span>{coins}</span>
      </div>
    </div>
  )
}
