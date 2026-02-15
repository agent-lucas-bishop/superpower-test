import { useState, useEffect, useRef } from 'react'
import type { ChallengeResult } from '../types'

const EXPRESSIONS: { emoji: string; label: string }[] = [
  { emoji: '😄', label: 'Happy' },
  { emoji: '😢', label: 'Sad' },
  { emoji: '😠', label: 'Angry' },
  { emoji: '😨', label: 'Scared' },
  { emoji: '😲', label: 'Surprised' },
  { emoji: '🤢', label: 'Disgusted' },
  { emoji: '😏', label: 'Smug' },
  { emoji: '🥺', label: 'Pleading' },
]

const ROUNDS = 5
const FLASH_MS = 200

function pickRandom<T>(arr: T[], exclude?: T): T {
  const filtered = exclude ? arr.filter(x => x !== exclude) : arr
  return filtered[Math.floor(Math.random() * filtered.length)]
}

function getOptions(correct: typeof EXPRESSIONS[0]) {
  const opts = [correct]
  while (opts.length < 4) {
    const o = pickRandom(EXPRESSIONS)
    if (!opts.find(x => x.label === o.label)) opts.push(o)
  }
  return opts.sort(() => Math.random() - 0.5)
}

interface Props { onComplete: (r: ChallengeResult) => void }

export default function ExpressionChallenge({ onComplete }: Props) {
  const [phase, setPhase] = useState<'ready' | 'flash' | 'answer' | 'feedback'>('ready')
  const [round, setRound] = useState(0)
  const [score, setScore] = useState(0)
  const [target, setTarget] = useState(EXPRESSIONS[0])
  const [options, setOptions] = useState<typeof EXPRESSIONS>([])
  const [correct, setCorrect] = useState<boolean | null>(null)
  const timerRef = useRef(0)

  const startRound = () => {
    const t = pickRandom(EXPRESSIONS)
    setTarget(t)
    setOptions(getOptions(t))
    setCorrect(null)
    setPhase('flash')
    timerRef.current = window.setTimeout(() => setPhase('answer'), FLASH_MS)
  }

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const handleAnswer = (label: string) => {
    if (phase !== 'answer') return
    const isCorrect = label === target.label
    setCorrect(isCorrect)
    if (isCorrect) setScore(s => s + 1)
    setPhase('feedback')

    setTimeout(() => {
      if (round + 1 >= ROUNDS) {
        const finalScore = score + (isCorrect ? 1 : 0)
        onComplete({ id: 'expression', score: Math.round((finalScore / ROUNDS) * 100) })
      } else {
        setRound(r => r + 1)
        startRound()
      }
    }, 1000)
  }

  if (phase === 'ready') {
    return (
      <div className="center-flex">
        <p className="instruction">An emoji will flash for just 200ms. Identify the emotion from the options. Trust your gut — you see more than you think.</p>
        <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>{ROUNDS} rounds</p>
        <button className="btn-primary" onClick={startRound}>Ready</button>
      </div>
    )
  }

  return (
    <div className="center-flex">
      <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Round {round + 1}/{ROUNDS}</p>

      <div style={{
        width: 120, height: 120,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '4rem',
        background: 'var(--bg)',
        border: '1px solid rgba(99,102,241,0.15)',
        borderRadius: 8,
      }}>
        {phase === 'flash' ? target.emoji : phase === 'feedback' ? target.emoji : '❓'}
      </div>

      {(phase === 'answer' || phase === 'feedback') && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, width: '100%', maxWidth: 300 }}>
          {options.map(o => (
            <button
              key={o.label}
              onClick={() => handleAnswer(o.label)}
              style={{
                padding: '0.7rem',
                background: phase === 'feedback' && o.label === target.label
                  ? 'rgba(34,197,94,0.2)'
                  : phase === 'feedback' && o.label !== target.label && correct === false
                  ? 'rgba(239,68,68,0.05)'
                  : 'rgba(99,102,241,0.08)',
                border: phase === 'feedback' && o.label === target.label
                  ? '1px solid var(--success)'
                  : '1px solid rgba(99,102,241,0.2)',
                borderRadius: 4,
                color: 'var(--text)',
                fontSize: '1rem',
                cursor: phase === 'answer' ? 'pointer' : 'default',
              }}
            >
              {o.emoji} {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
