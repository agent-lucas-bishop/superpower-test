import { useState, useEffect, useCallback, useRef } from 'react'
import type { ChallengeResult } from '../types'

const ROUNDS = 5
const FLASH_MS = 300
const SHAPES = ['●', '▲', '■', '◆', '★']
const CORNERS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const
type Corner = typeof CORNERS[number]

interface Props { onComplete: (r: ChallengeResult) => void }

export default function PeripheralChallenge({ onComplete }: Props) {
  const [phase, setPhase] = useState<'ready' | 'fixate' | 'flash' | 'answer' | 'feedback'>('ready')
  const [round, setRound] = useState(0)
  const [score, setScore] = useState(0)
  const [targetCorner, setTargetCorner] = useState<Corner>('top-left')
  const [targetShape, setTargetShape] = useState('●')
  const [correct, setCorrect] = useState<boolean | null>(null)
  const timerRef = useRef<number>(0)

  const startRound = useCallback(() => {
    setCorrect(null)
    setPhase('fixate')
    const corner = CORNERS[Math.floor(Math.random() * 4)]
    const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)]
    setTargetCorner(corner)
    setTargetShape(shape)
    
    timerRef.current = window.setTimeout(() => {
      setPhase('flash')
      timerRef.current = window.setTimeout(() => {
        setPhase('answer')
      }, FLASH_MS)
    }, 1500 + Math.random() * 1500) // random delay 1.5-3s
  }, [])

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const handleAnswer = (corner: Corner) => {
    if (phase !== 'answer') return
    const isCorrect = corner === targetCorner
    setCorrect(isCorrect)
    if (isCorrect) setScore(s => s + 1)
    setPhase('feedback')
    
    setTimeout(() => {
      if (round + 1 >= ROUNDS) {
        const finalScore = score + (isCorrect ? 1 : 0)
        onComplete({ id: 'peripheral', score: Math.round((finalScore / ROUNDS) * 100) })
      } else {
        setRound(r => r + 1)
        startRound()
      }
    }, 800)
  }

  if (phase === 'ready') {
    return (
      <div className="center-flex">
        <p className="instruction">Stare at the center dot. A shape will briefly flash in one corner. Identify which corner without moving your eyes.</p>
        <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>{ROUNDS} rounds</p>
        <button className="btn-primary" onClick={startRound}>Ready</button>
      </div>
    )
  }

  const cornerStyle = (corner: Corner): React.CSSProperties => {
    const base: React.CSSProperties = {
      position: 'absolute', fontSize: '2rem',
      transition: 'opacity 0.05s',
      opacity: phase === 'flash' && corner === targetCorner ? 1 : 0,
    }
    if (corner === 'top-left') return { ...base, top: 10, left: 10 }
    if (corner === 'top-right') return { ...base, top: 10, right: 10 }
    if (corner === 'bottom-left') return { ...base, bottom: 10, left: 10 }
    return { ...base, bottom: 10, right: 10 }
  }

  const answerBtnStyle = (corner: Corner): React.CSSProperties => ({
    position: 'absolute',
    padding: '0.8rem 1.2rem',
    background: phase === 'feedback' && corner === targetCorner ? 'rgba(34,197,94,0.3)' : 'rgba(99,102,241,0.1)',
    border: '1px solid rgba(99,102,241,0.3)',
    borderRadius: 4,
    color: 'var(--text)',
    fontSize: '0.85rem',
    cursor: phase === 'answer' ? 'pointer' : 'default',
    ...(corner === 'top-left' ? { top: 8, left: 8 } : {}),
    ...(corner === 'top-right' ? { top: 8, right: 8 } : {}),
    ...(corner === 'bottom-left' ? { bottom: 8, left: 8 } : {}),
    ...(corner === 'bottom-right' ? { bottom: 8, right: 8 } : {}),
  })

  return (
    <div className="center-flex">
      <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Round {round + 1}/{ROUNDS}</p>
      <div style={{
        position: 'relative',
        width: '100%',
        maxWidth: 350,
        aspectRatio: '1',
        background: 'var(--bg)',
        border: '1px solid rgba(99,102,241,0.15)',
        borderRadius: 4,
      }}>
        {/* Center dot */}
        <div style={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
          width: 14, height: 14, borderRadius: '50%',
          background: phase === 'fixate' || phase === 'flash' ? 'var(--accent)' : 'var(--text-dim)',
          boxShadow: phase === 'fixate' || phase === 'flash' ? '0 0 15px var(--accent)' : 'none',
        }} />

        {/* Flash shapes */}
        {CORNERS.map(c => (
          <div key={c} style={cornerStyle(c)}>{targetShape}</div>
        ))}

        {/* Answer buttons */}
        {phase === 'answer' || phase === 'feedback' ? CORNERS.map(c => (
          <button key={c} style={answerBtnStyle(c)} onClick={() => handleAnswer(c)}>
            {c.replace('-', ' ')}
          </button>
        )) : null}

        {phase === 'fixate' && (
          <p style={{ position: 'absolute', bottom: '50%', left: '50%', transform: 'translate(-50%, 40px)', color: 'var(--text-dim)', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
            Focus on the dot...
          </p>
        )}
      </div>

      {phase === 'feedback' && (
        <p style={{ color: correct ? 'var(--success)' : 'var(--danger)' }}>
          {correct ? '✅ Correct!' : `❌ It was ${targetCorner.replace('-', ' ')}`}
        </p>
      )}
    </div>
  )
}
