import RoundBanner from './RoundBanner'
import FighterCard from './FighterCard'
import VsBadge from '../../shared/components/VsBadge'
import JudgeVerdict from '../judge-verdict/JudgeVerdict'

/**
 * Renders one complete battle round: Challenge -> 2 Fighters + VS -> Judge Verdict.
 */
export default function BattleRound({ round }) {
  const { roundNumber, problem, solution_1, solution_2, judgement } = round
  const s1 = judgement.solution_1_score
  const s2 = judgement.solution_2_score

  return (
    <section id={`round-${roundNumber}`} className="scroll-mt-24 space-y-6">
      <RoundBanner roundNumber={roundNumber} problem={problem} />

      {/* 2-Column Fighter Stage */}
      <div className="relative">
        <div className="lg:absolute lg:left-1/2 lg:top-16 lg:-translate-x-1/2 z-10 flex justify-center -my-3 lg:my-0">
          <VsBadge />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          <FighterCard
            character="atlas"
            name="Nvidia"
            role="Nvidia Model"
            modelLabel="Challenger 01"
            solution={solution_1}
            score={s1}
            isWinner={s1 > s2}
          />
          <FighterCard
            character="nova"
            name="Cohere"
            role="Cohere Model"
            modelLabel="Challenger 02"
            solution={solution_2}
            score={s2}
            isWinner={s2 > s1}
          />
        </div>
      </div>

      <JudgeVerdict judgement={judgement} />
    </section>
  )
}
