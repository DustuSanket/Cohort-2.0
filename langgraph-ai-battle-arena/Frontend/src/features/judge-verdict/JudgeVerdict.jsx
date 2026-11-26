import CharacterAvatar from '../../shared/components/CharacterAvatar'

/**
 * The Arbiter's verdict card comparing both fighters' scores and reasoning.
 */
export default function JudgeVerdict({ judgement }) {
  const {
    solution_1_score,
    solution_2_score,
    solution_1_reasoning,
    solution_2_reasoning,
  } = judgement

  const winner =
    solution_1_score > solution_2_score
      ? 'Nvidia Model'
      : solution_2_score > solution_1_score
        ? 'Cohere Model'
        : 'Tie Match'

  const total = solution_1_score + solution_2_score || 1
  const atlasShare = Math.round((solution_1_score / total) * 100)
  const novaShare = 100 - atlasShare

  return (
    <section className="bg-surface-card border border-arena-border rounded-2xl p-5 sm:p-7 relative overflow-hidden space-y-6">
      {/* Ochre gold top bar */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-judge" />

      {/* Judge Header & Winner Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-arena-border/70 pt-1">
        <div className="flex items-center gap-3.5">
          <CharacterAvatar character="judge" size="md" />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-lg sm:text-xl font-extrabold text-ink">
                Gemini’s Verdict
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-judge-soft text-judge text-[10px] font-mono font-bold uppercase tracking-wider">
                Judge Recommendation
              </span>
            </div>
            <p className="text-xs font-mono text-ink-muted mt-0.5">
              Impartial scoring & comparative reasoning by Gemini
            </p>
          </div>
        </div>

        {/* Winner Pill */}
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-judge-soft border border-judge/30">
          <span className="text-xl">🏆</span>
          <div>
            <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-ink-muted">
              Recommended Winner
            </div>
            <div className="text-sm font-extrabold text-ink">{winner}</div>
          </div>
        </div>
      </div>

      {/* Head-to-Head Score Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-mono font-bold">
          <span className="text-atlas">Nvidia ({solution_1_score}/10)</span>
          <span className="text-[10px] uppercase tracking-wider text-ink-muted">
            Score Split
          </span>
          <span className="text-nova">Cohere ({solution_2_score}/10)</span>
        </div>
        <div className="w-full h-3 rounded-full bg-surface-high overflow-hidden flex gap-0.5">
          <div
            className="bg-atlas h-full rounded-l-full transition-all duration-700"
            style={{ width: `${atlasShare}%` }}
          />
          <div
            className="bg-nova h-full rounded-r-full transition-all duration-700"
            style={{ width: `${novaShare}%` }}
          />
        </div>
      </div>

      {/* Side-by-Side Reasoning */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-surface-low border-l-4 border-atlas space-y-1.5">
          <div className="font-mono text-xs font-bold text-atlas">
            Nvidia — {solution_1_score} / 10
          </div>
          <p className="text-sm text-ink/85 leading-relaxed">
            {solution_1_reasoning}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-surface-low border-l-4 border-nova space-y-1.5">
          <div className="font-mono text-xs font-bold text-nova">
            Cohere — {solution_2_score} / 10
          </div>
          <p className="text-sm text-ink/85 leading-relaxed">
            {solution_2_reasoning}
          </p>
        </div>
      </div>
    </section>
  )
}
