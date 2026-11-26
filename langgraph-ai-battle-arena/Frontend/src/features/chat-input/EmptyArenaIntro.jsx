import CharacterAvatar from '../../shared/components/CharacterAvatar'
import VsBadge from '../../shared/components/VsBadge'

const STARTER_TOPICS = [
  'Design a rate limiter for 100k req/s',
  'Microservices vs Modular Monolith for a startup',
  'Explain quantum computing to a 12-year-old',
  'Best caching strategy for a social media feed',
]

/**
 * Welcoming gamified stage shown before the first round is submitted.
 */
export default function EmptyArenaIntro({ onSelectTopic }) {
  return (
    <section className="py-10 md:py-14 flex flex-col items-center text-center space-y-10">
      {/* Title */}
      <div className="space-y-3 max-w-2xl">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-judge-soft border border-judge/30 text-judge text-[11px] font-mono font-bold uppercase tracking-wider">
          2 Fighters • 1 Impartial Judge
        </span>
        <h1 className="text-4xl md:text-5xl font-extrabold text-ink tracking-tight">
          Send a Topic. Watch Them{' '}
          <span className="text-atlas">Battle.</span>
        </h1>
        <p className="text-ink-muted text-base md:text-lg leading-relaxed">
          Type any problem or question below. Nvidia Model and Cohere Model will
          each craft a solution, and Gemini will score and crown the
          winner—round after round on this page.
        </p>
      </div>

      {/* Character Face-Off Preview */}
      <div className="w-full max-w-3xl grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        <div className="bg-surface-card border border-arena-border rounded-2xl p-5 flex flex-col items-center gap-2.5">
          <CharacterAvatar character="atlas" size="lg" />
          <div>
            <div className="font-bold text-ink text-base">Nvidia</div>
            <div className="text-xs font-mono text-atlas font-semibold">
              Nvidia Model • Challenger 01
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 py-2">
          <VsBadge />
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-judge-soft border border-judge/30">
            <CharacterAvatar character="judge" size="sm" />
            <span className="text-xs font-semibold text-ink">
              Judged by <span className="text-judge font-bold">Gemini</span>
            </span>
          </div>
        </div>

        <div className="bg-surface-card border border-arena-border rounded-2xl p-5 flex flex-col items-center gap-2.5">
          <CharacterAvatar character="nova" size="lg" />
          <div>
            <div className="font-bold text-ink text-base">Cohere</div>
            <div className="text-xs font-mono text-nova font-semibold">
              Cohere Model • Challenger 02
            </div>
          </div>
        </div>
      </div>

      {/* Quick Start Topics */}
      <div className="space-y-3 max-w-2xl">
        <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-ink-muted">
          Pick a starter duel or type your own below
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {STARTER_TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => onSelectTopic(topic)}
              className="px-4 py-2 rounded-full bg-surface-card border border-arena-border text-xs font-semibold text-ink hover:bg-surface-high hover:border-judge/50 transition-all cursor-pointer active:scale-95"
            >
              ⚡ {topic}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
