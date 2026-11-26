import ReactMarkdown from 'react-markdown'
import CharacterAvatar from '../../shared/components/CharacterAvatar'
import ScoreBar from '../../shared/components/ScoreBar'

/**
 * Gamified fighter card with celebratory winner styling, score power bar,
 * and markdown-formatted solution.
 */
export default function FighterCard({
  character,
  name,
  role,
  modelLabel,
  solution,
  score,
  isWinner,
}) {
  const isAtlas = character === 'atlas'

  const cardShell = isWinner
    ? 'border-2 border-judge/80 shadow-[0_8px_36px_rgba(224,164,59,0.14)]'
    : 'border border-arena-border'

  const topBarClass = isWinner
    ? 'bg-gradient-to-r from-judge via-[#f0bc5e] to-judge h-2'
    : isAtlas
      ? 'bg-atlas h-1.5'
      : 'bg-nova h-1.5'

  const badgeBg = isAtlas ? 'bg-atlas-soft text-atlas' : 'bg-nova-soft text-nova'

  return (
    <article
      className={`bg-surface-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden transition-all ${cardShell}`}
    >
      {/* Top accent strip */}
      <div className={`absolute top-0 left-0 right-0 ${topBarClass}`} />

      {/* Subtle warm radial glow at the top for the winner */}
      {isWinner && (
        <div
          className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-80 h-36 rounded-full opacity-20 blur-2xl"
          style={{ background: '#E0A43B' }}
        />
      )}

      <div className="relative z-10">
        {/* Celebratory Winner Banner */}
        {isWinner && (
          <div className="mb-4 -mx-1 px-3.5 py-2 rounded-xl bg-judge-soft border border-judge/40 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-extrabold uppercase tracking-wider text-judge">
              <span>👑</span> Champion • Round Winner
            </span>
            <span className="text-[11px] font-mono font-bold text-ink-muted">
              Top Rated
            </span>
          </div>
        )}

        {/* Fighter Header */}
        <div className="flex items-start justify-between gap-3 pb-4 pt-1">
          <div className="flex items-center gap-3">
            <CharacterAvatar character={character} size="md" />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-extrabold text-ink">{name}</h3>
                <span
                  className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full ${badgeBg}`}
                >
                  {role}
                </span>
              </div>
              <p className="text-xs font-mono text-ink-muted mt-0.5">
                {modelLabel}
              </p>
            </div>
          </div>

          {/* Score Pill */}
          <div
            className={`px-3 py-1.5 rounded-xl font-mono font-extrabold text-sm shrink-0 ${
              isWinner
                ? 'bg-judge text-[#141210] shadow-sm'
                : `${badgeBg} border border-arena-border`
            }`}
          >
            {score}{' '}
            <span className="text-xs font-semibold opacity-75">/ 10</span>
          </div>
        </div>

        {/* Power Gauge */}
        <div className="mb-5">
          <ScoreBar score={score} accent={character} isWinner={isWinner} />
        </div>

        {/* Markdown Solution */}
        <div className="prose text-sm">
          <ReactMarkdown>{solution}</ReactMarkdown>
        </div>
      </div>
    </article>
  )
}
