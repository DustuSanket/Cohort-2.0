/**
 * Slim dark-mode top header bar with live match scoreboard and Reset Arena control.
 */
export default function ArenaHeader({ roundCount, scoreboard, onClear }) {
  return (
    <header className="sticky top-0 z-40 bg-surface/90 backdrop-blur-md border-b border-arena-border">
      <div className="h-16 max-w-[1160px] mx-auto px-6 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-surface-low border border-arena-border text-ink flex items-center justify-center font-mono text-sm font-bold">
            ⚔️
          </div>
          <span className="font-bold text-ink text-base md:text-lg tracking-tight">
            AI Battle Arena
          </span>
          <span className="hidden sm:inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-surface-low border border-arena-border text-ink-muted uppercase tracking-wider">
            Live Duel
          </span>
        </div>

        {/* Center Live Scoreboard */}
        <div className="hidden md:flex items-center gap-3 px-4 py-1.5 rounded-full bg-surface-card border border-arena-border">
          <span className="text-[11px] font-mono font-bold text-ink-muted uppercase">
            {roundCount === 0 ? 'Ready' : `Rounds: ${roundCount}`}
          </span>
          <span className="h-3 w-px bg-arena-border" />
          <div className="flex items-center gap-2.5 font-mono text-xs font-bold">
            <span className="flex items-center gap-1.5 text-atlas">
              <span className="w-2 h-2 rounded-full bg-atlas" />
              Nvidia {scoreboard.atlas}
            </span>
            <span className="text-ink-muted font-normal">—</span>
            <span className="flex items-center gap-1.5 text-nova">
              {scoreboard.nova} Cohere
              <span className="w-2 h-2 rounded-full bg-nova" />
            </span>
          </div>
        </div>

        {/* Right Action */}
        <button
          type="button"
          onClick={onClear}
          disabled={roundCount === 0}
          className="px-3.5 py-1.5 rounded-full bg-surface-card border border-arena-border text-xs font-semibold text-ink hover:bg-surface-high transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Reset Arena
        </button>
      </div>
    </header>
  )
}
