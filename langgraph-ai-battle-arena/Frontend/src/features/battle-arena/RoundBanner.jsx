/**
 * Displays the round number and the user's challenge prompt at the top of each round.
 */
export default function RoundBanner({ roundNumber, problem }) {
  return (
    <div className="bg-surface-card border border-arena-border rounded-2xl p-5 sm:p-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-atlas via-judge to-nova" />

      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-low border border-arena-border text-ink text-xs font-mono font-bold tracking-wide">
          ROUND {String(roundNumber).padStart(2, '0')}
        </span>
        <span className="text-[11px] font-mono text-ink-muted uppercase tracking-wider">
          Challenge Topic
        </span>
      </div>

      <p className="text-base sm:text-lg font-semibold text-ink leading-relaxed">
        “{problem}”
      </p>
    </div>
  )
}
