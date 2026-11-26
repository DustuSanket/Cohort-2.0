/**
 * Gamified power/score gauge bar for each fighter.
 */
export default function ScoreBar({ score, accent = 'atlas', isWinner = false }) {
  const pct = Math.min(100, Math.max(0, (score / 10) * 100))
  const barClass = isWinner
    ? 'bg-gradient-to-r from-judge via-[#eab759] to-judge'
    : accent === 'atlas'
      ? 'bg-atlas'
      : 'bg-nova'

  return (
    <div className="w-full space-y-1.5">
      <div className="w-full h-2.5 rounded-full bg-surface-high overflow-hidden">
        <div
          className={`h-full rounded-full ${barClass} transition-all duration-700 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
