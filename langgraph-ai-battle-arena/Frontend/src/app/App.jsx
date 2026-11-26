import { useEffect, useRef, useState, useCallback } from 'react'
import { useBattle } from '../shared/hooks/useBattle'
import ArenaHeader from '../features/arena-header/ArenaHeader'
import EmptyArenaIntro from '../features/chat-input/EmptyArenaIntro'
import ChatComposer from '../features/chat-input/ChatComposer'
import BattleRound from '../features/battle-arena/BattleRound'
import RoundNavigator from '../features/battle-arena/RoundNavigator'
import LoadingRound from '../shared/components/LoadingRound'

export default function App() {
  const {
    rounds,
    pendingRound,
    error,
    isBattling,
    scoreboard,
    sendChallenge,
    clearArena,
  } = useBattle()

  const feedEndRef = useRef(null)
  const [activeRound, setActiveRound] = useState(1)

  // Auto-scroll to newest round or loading card
  useEffect(() => {
    if (rounds.length > 0 || pendingRound) {
      feedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }
  }, [rounds.length, pendingRound])

  // Track which round is currently in view while scrolling
  useEffect(() => {
    if (rounds.length < 2) return

    const handleScroll = () => {
      const viewportMid = window.innerHeight * 0.4
      let current = 1
      for (const r of rounds) {
        const el = document.getElementById(`round-${r.roundNumber}`)
        if (el) {
          const rect = el.getBoundingClientRect()
          if (rect.top <= viewportMid) {
            current = r.roundNumber
          }
        }
      }
      setActiveRound(current)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [rounds])

  const displayedActiveRound = Math.min(activeRound, rounds.length || 1)

  const jumpToRound = useCallback((roundNumber) => {
    const el = document.getElementById(`round-${roundNumber}`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  return (
    <div className="min-h-screen flex flex-col bg-surface text-ink">
      <ArenaHeader
        roundCount={rounds.length}
        scoreboard={scoreboard}
        onClear={clearArena}
      />

      {/* Single-page scrollable battle feed with bottom clearance for floating dock */}
      <main className="flex-1 w-full max-w-[1160px] mx-auto px-6 pt-8 pb-44 space-y-12">
        {rounds.length === 0 && !pendingRound && (
          <EmptyArenaIntro onSelectTopic={sendChallenge} />
        )}

        {rounds.map((round) => (
          <BattleRound key={round.id} round={round} />
        ))}

        {pendingRound && (
          <LoadingRound
            roundNumber={pendingRound.roundNumber}
            problem={pendingRound.problem}
          />
        )}

        {error && (
          <div className="rounded-xl bg-atlas-soft border border-atlas/40 px-4 py-3 text-sm text-atlas font-medium">
            {error}
          </div>
        )}

        <div ref={feedEndRef} />
      </main>

      {/* Floating Round Up/Down Navigator */}
      <RoundNavigator
        rounds={rounds}
        activeRound={displayedActiveRound}
        onJump={jumpToRound}
      />

      {/* Eye-catching Pop-out Chat Dock */}
      <ChatComposer
        nextRoundNumber={rounds.length + 1}
        isBattling={isBattling}
        onSend={sendChallenge}
      />
    </div>
  )
}
