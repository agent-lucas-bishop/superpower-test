import { useState, useRef, useCallback } from 'react'
import type { ChallengeResult } from '../types'

const TARGET_MS = 5000
const ROUNDS = 3

interface Props { onComplete: (r: ChallengeResult) => void }

export default function TimeChallenge({ onComplete }: Props) {
  const [phase, setPhase] = useState<'ready' | 'holding' | 'feedback' | 'done'>('ready')
  const [round, setRound] = useState(0)
  const [errors, setErrors] = useState<number[]>([])
  const [lastError, setLastError] = useState<number | null>(null)
  const startRef = useRef(0)

  const handleDown = useCallback(() => {
    startRef.current = performance.now()
    setPhase('holding')
    setLastError(null)
  }, [])

  const handleUp = useCallback(() => {
    if (phase !== 'holding') return
    const elapsed = performance.now() - startRef.current
    const error = Math.abs(elapsed - TARGET_MS)
    setLastError(error)
    setErrors(prev => [...prev, error])
    setPhase('feedback')

    setTimeout(() => {
      if (round + 1 >= ROUNDS) {
        const allErrors = [...errors, error]
        const avgError = allErrors.reduce((a, b) => a + b, 0) / allErrors.length
        // 0ms error = 100, 2500ms+ error = 0
        const score = Math.max(0, Math.round(100 - (avgError / 2500) * 100))
        onComplete({ id: 'time', score, raw: avgError })
        setPhase('done')
      } else {
        setRound(r => r + 1)
        setPhase('ready')
      }
    }, 1500)
  }, [phase, round, errors, onComplete])

  if (phase === 'ready' && round === 0) {
    return (
      <div className="center-flex">
        <p className="instruction">Press and hold for exactly 5 seconds, then release. No counting out loud — use your internal clock.</p>
        <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>{ROUNDS} attempts, best average wins</p>
        <button className="btn-primary" onMouseDown={handleDown} onTouchStart={handleDown} onMouseUp={handleUp} onTouchEnd={handleUp}>
          Hold for 5s
        </button>
      </div>
    )
  }

  return (
    <div className="center-flex">
      <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Attempt {Math.min(round + 1, ROUNDS)}/{ROUNDS}</p>
      
      {phase === 'holding' && (
        <>
          <div style={{
            width: 120, height: 120, borderRadius: '50%',
            border: '3px solid var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            animation: 'pulse 1s infinite',
            fontSize: '2rem',
          }}>
            ⏱️
          </div>
          <p style={{ color: 'var(--accent2)', fontSize: '1.1rem' }}>Holding... release when you feel 5 seconds</p>
          <button className="btn-primary" onMouseUp={handleUp} onTouchEnd={handleUp} style={{ userSelect: 'none' }}>
            Release
          </button>
        </>
      )}

      {phase === 'feedback' && lastError !== null && (
        <>
          <div className="score-label">{lastError < 200 ? '🎯' : lastError < 500 ? '👍' : '😬'}</div>
          <p style={{ fontSize: '1.2rem' }}>
            Off by <strong style={{ color: lastError < 300 ? 'var(--success)' : lastError < 800 ? 'var(--accent)' : 'var(--danger)' }}>
              {(lastError / 1000).toFixed(2)}s
            </strong>
          </p>
        </>
      )}

      {(phase === 'ready' && round > 0) && (
        <button className="btn-primary" onMouseDown={handleDown} onTouchStart={handleDown} onMouseUp={handleUp} onTouchEnd={handleUp}>
          Hold for 5s
        </button>
      )}
    </div>
  )
}
