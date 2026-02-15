import { useState, useCallback } from 'react'
import type { ChallengeResult } from './types'
import { CHALLENGE_ORDER, CHALLENGE_META } from './types'
import { saveBest } from './store'
import PatternChallenge from './challenges/PatternChallenge'
import TimeChallenge from './challenges/TimeChallenge'
import PeripheralChallenge from './challenges/PeripheralChallenge'
import RhythmChallenge from './challenges/RhythmChallenge'
import ExpressionChallenge from './challenges/ExpressionChallenge'
import ResultsScreen from './ResultsScreen'

type Screen = 'landing' | 'challenge' | 'results'

const CHALLENGE_COMPONENTS = {
  pattern: PatternChallenge,
  time: TimeChallenge,
  peripheral: PeripheralChallenge,
  rhythm: RhythmChallenge,
  expression: ExpressionChallenge,
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('landing')
  const [challengeIndex, setChallengeIndex] = useState(0)
  const [results, setResults] = useState<ChallengeResult[]>([])

  const startAssessment = () => {
    setResults([])
    setChallengeIndex(0)
    setScreen('challenge')
  }

  const handleComplete = useCallback((result: ChallengeResult) => {
    setResults(prev => {
      const next = [...prev, result]
      if (next.length === CHALLENGE_ORDER.length) {
        saveBest(next)
        setTimeout(() => setScreen('results'), 800)
      } else {
        setTimeout(() => setChallengeIndex(i => i + 1), 800)
      }
      return next
    })
  }, [])

  if (screen === 'landing') {
    return (
      <div className="center-flex fade-in" style={{ minHeight: '100vh', padding: '2rem' }}>
        <div style={{ fontSize: '4rem', marginBottom: '0.5rem' }}>⚡</div>
        <h1 style={{ fontSize: 'clamp(1.5rem, 5vw, 2.5rem)', textAlign: 'center', lineHeight: 1.2 }}>
          WHAT'S YOUR<br />
          <span style={{ background: 'linear-gradient(90deg, var(--accent), var(--accent2))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            SUPERPOWER?
          </span>
        </h1>
        <p style={{ color: 'var(--text-dim)', maxWidth: 420, textAlign: 'center', fontSize: '1.1rem', lineHeight: 1.6 }}>
          No questions. No quiz. Five reaction-based micro-challenges that reveal your hidden abilities.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center', margin: '1rem 0' }}>
          {CHALLENGE_ORDER.map(id => (
            <div key={id} style={{ background: 'var(--bg2)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 4, padding: '0.4rem 0.8rem', fontSize: '0.85rem', color: 'var(--text-dim)' }}>
              {CHALLENGE_META[id].icon} {CHALLENGE_META[id].label}
            </div>
          ))}
        </div>
        <button className="btn-primary" onClick={startAssessment} style={{ marginTop: '1rem' }}>
          Begin Assessment
        </button>
        <p style={{ color: 'var(--text-dim)', fontSize: '0.8rem', marginTop: '0.5rem' }}>~3 minutes · All client-side · No data collected</p>
      </div>
    )
  }

  if (screen === 'results') {
    return <ResultsScreen results={results} onRestart={startAssessment} />
  }

  const currentId = CHALLENGE_ORDER[challengeIndex]
  const ChallengeComp = CHALLENGE_COMPONENTS[currentId]

  return (
    <div style={{ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '1rem' }}>
      <div className="progress-bar" style={{ maxWidth: 700, width: '95%', marginTop: '1rem' }}>
        {CHALLENGE_ORDER.map((id, i) => (
          <div key={id} className={`progress-dot ${i < challengeIndex ? 'done' : i === challengeIndex ? 'active' : ''}`} />
        ))}
      </div>
      <div className="hud-frame fade-in" key={currentId}>
        <p className="challenge-title">Challenge {challengeIndex + 1} of {CHALLENGE_ORDER.length}</p>
        <h2 className="challenge-name">{CHALLENGE_META[currentId].icon} {CHALLENGE_META[currentId].label}</h2>
        <ChallengeComp onComplete={handleComplete} />
      </div>
    </div>
  )
}
