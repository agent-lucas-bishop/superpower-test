import { useState, useRef, useCallback, useEffect } from 'react'
import type { ChallengeResult } from '../types'

const BPM = 100
const BEAT_INTERVAL = 60000 / BPM // 600ms
const GUIDED_BEATS = 8
const FREE_BEATS = 8

interface Props { onComplete: (r: ChallengeResult) => void }

export default function RhythmChallenge({ onComplete }: Props) {
  const [phase, setPhase] = useState<'ready' | 'listen' | 'tap' | 'done'>('ready')
  const [beatCount, setBeatCount] = useState(0)
  const [tapCount, setTapCount] = useState(0)
  const [flash, setFlash] = useState(false)
  const tapsRef = useRef<number[]>([])
  const audioCtxRef = useRef<AudioContext | null>(null)
  const intervalRef = useRef<number>(0)
  const beatStartRef = useRef(0)

  const playClick = useCallback(() => {
    if (!audioCtxRef.current) audioCtxRef.current = new AudioContext()
    const ctx = audioCtxRef.current
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.value = 800
    gain.gain.value = 0.3
    osc.start()
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1)
    osc.stop(ctx.currentTime + 0.1)
    setFlash(true)
    setTimeout(() => setFlash(false), 100)
  }, [])

  const startListening = useCallback(() => {
    setPhase('listen')
    setBeatCount(0)
    let count = 0
    beatStartRef.current = performance.now()
    
    const tick = () => {
      playClick()
      count++
      setBeatCount(count)
      if (count >= GUIDED_BEATS) {
        clearInterval(intervalRef.current)
        setPhase('tap')
        setTapCount(0)
        tapsRef.current = []
        beatStartRef.current = performance.now()
      }
    }
    
    tick()
    intervalRef.current = window.setInterval(tick, BEAT_INTERVAL)
  }, [playClick])

  useEffect(() => () => clearInterval(intervalRef.current), [])

  const handleTap = useCallback(() => {
    if (phase !== 'tap') return
    const now = performance.now()
    tapsRef.current.push(now)
    setTapCount(tapsRef.current.length)
    setFlash(true)
    setTimeout(() => setFlash(false), 100)

    if (tapsRef.current.length >= FREE_BEATS) {
      // Calculate accuracy: compare intervals to expected
      const taps = tapsRef.current
      const intervals = taps.slice(1).map((t, i) => t - taps[i])
      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length
      const avgError = Math.abs(avgInterval - BEAT_INTERVAL)
      // Also check consistency (std dev)
      const variance = intervals.reduce((sum, iv) => sum + (iv - avgInterval) ** 2, 0) / intervals.length
      const stdDev = Math.sqrt(variance)
      
      // Score: combo of accuracy to BPM + consistency
      const tempoScore = Math.max(0, 100 - (avgError / BEAT_INTERVAL) * 100)
      const consistencyScore = Math.max(0, 100 - (stdDev / BEAT_INTERVAL) * 100)
      const score = Math.round(tempoScore * 0.5 + consistencyScore * 0.5)
      
      setPhase('done')
      onComplete({ id: 'rhythm', score: Math.min(100, Math.max(0, score)) })
    }
  }, [phase, onComplete])

  if (phase === 'ready') {
    return (
      <div className="center-flex">
        <p className="instruction">Listen to the beat. After {GUIDED_BEATS} clicks, the sound stops — keep tapping at the same tempo for {FREE_BEATS} more beats.</p>
        <button className="btn-primary" onClick={startListening}>Start Beat</button>
      </div>
    )
  }

  return (
    <div className="center-flex">
      <p style={{ color: 'var(--accent2)', fontSize: '0.85rem', letterSpacing: 2, textTransform: 'uppercase' }}>
        {phase === 'listen' ? `Listening... ${beatCount}/${GUIDED_BEATS}` : phase === 'tap' ? `Keep tapping! ${tapCount}/${FREE_BEATS}` : 'Done!'}
      </p>

      <button
        onMouseDown={handleTap}
        onTouchStart={(e) => { e.preventDefault(); handleTap() }}
        disabled={phase !== 'tap'}
        style={{
          width: 160, height: 160, borderRadius: '50%',
          background: flash
            ? 'linear-gradient(135deg, var(--accent), var(--accent2))'
            : phase === 'tap'
            ? 'rgba(99,102,241,0.15)'
            : 'rgba(99,102,241,0.05)',
          border: `2px solid ${flash ? 'var(--accent2)' : 'rgba(99,102,241,0.3)'}`,
          color: 'var(--text)',
          fontSize: '2.5rem',
          cursor: phase === 'tap' ? 'pointer' : 'default',
          transition: 'background 0.05s, border-color 0.05s',
          boxShadow: flash ? '0 0 30px rgba(99,102,241,0.5)' : 'none',
        }}
      >
        {phase === 'listen' ? '🔊' : '👆'}
      </button>

      {phase === 'tap' && (
        <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>Tap the circle to the beat</p>
      )}
    </div>
  )
}
