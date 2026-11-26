/**
 * Floating vertical round navigator shown when there are 2+ rounds.
 * Displays quick-jump buttons to scroll directly to the round above or below.
 */
export default function RoundNavigator({ rounds, activeRound, onJump }) {
  if (rounds.length < 2) return null

  const prevRound = activeRound > 1 ? activeRound - 1 : null
  const nextRound = activeRound < rounds.length ? activeRound + 1 : null

  return (
    <nav
      aria-label="Round navigation"
      className="fixed right-5 top-1/2 -translate-y-1/2 z-30 hidden xl:flex flex-col items-stretch gap-2 p-2 rounded-2xl bg-surface-dock/95 backdrop-blur-md border border-dock-border shadow-[0_10px_30px_rgba(0,0,0,0.45)]"
    >
      {/* Jump Up to Previous Round */}
      <button
        type="button"
        disabled={!prevRound}
        onClick={() => prevRound && onJump(prevRound)}
        className="px-3 py-2 rounded-xl bg-surface-low hover:bg-surface-high border border-arena-border text-xs font-mono font-bold text-ink flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
      >
        <span className="text-judge">↑</span>
        <span>
          {prevRound ? `Round ${String(prevRound).padStart(2, '0')}` : 'Top'}
        </span>
      </button>

      {/* Current Round Pill */}
      <div className="px-3 py-1.5 rounded-xl bg-judge-soft border border-judge/40 text-center">
        <div className="text-[9px] font-mono uppercase tracking-wider text-ink-muted">
          Viewing
        </div>
        <div className="text-xs font-mono font-extrabold text-judge">
          {String(activeRound).padStart(2, '0')} / {String(rounds.length).padStart(2, '0')}
        </div>
      </div>

      {/* Jump Down to Next Round */}
      <button
        type="button"
        disabled={!nextRound}
        onClick={() => nextRound && onJump(nextRound)}
        className="px-3 py-2 rounded-xl bg-surface-low hover:bg-surface-high border border-arena-border text-xs font-mono font-bold text-ink flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
      >
        <span className="text-judge">↓</span>
        <span>
          {nextRound ? `Round ${String(nextRound).padStart(2, '0')}` : 'Latest'}
        </span>
      </button>
    </nav>
  )
}
