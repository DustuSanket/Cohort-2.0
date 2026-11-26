import CharacterAvatar from './CharacterAvatar'

/**
 * Inline loading card appended to the bottom of the battle feed
 * while the two fighters generate their responses and the judge deliberates.
 */
export default function LoadingRound({ roundNumber, problem }) {
  return (
    <div className="bg-surface-card border border-arena-border rounded-2xl p-6 space-y-5 animate-pulse">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-judge-soft border border-judge/40 text-judge text-xs font-mono font-bold">
          ROUND {String(roundNumber).padStart(2, '0')} • IN PROGRESS
        </span>
        <span className="text-xs font-mono text-ink-muted">
          Contenders entering arena…
        </span>
      </div>

      <p className="text-base font-semibold text-ink bg-surface-low rounded-xl p-4 border border-arena-border">
        “{problem}”
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center pt-2">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-atlas-soft/70 border border-atlas/30">
          <CharacterAvatar character="atlas" size="sm" />
          <div>
            <div className="text-xs font-bold text-atlas">Nvidia Model</div>
            <div className="text-[11px] text-ink-muted">Drafting solution…</div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-xl bg-nova-soft/70 border border-nova/30">
          <CharacterAvatar character="nova" size="sm" />
          <div>
            <div className="text-xs font-bold text-nova">Cohere Model</div>
            <div className="text-[11px] text-ink-muted">Building counter-solution…</div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-xl bg-judge-soft/70 border border-judge/30">
          <CharacterAvatar character="judge" size="sm" />
          <div>
            <div className="text-xs font-bold text-judge">Gemini</div>
            <div className="text-[11px] text-ink-muted">Awaiting submissions…</div>
          </div>
        </div>
      </div>
    </div>
  )
}
