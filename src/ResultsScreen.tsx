import { useEffect, useRef, useState } from 'react'
import type { ChallengeResult } from './types'
import { CHALLENGE_META, SUPERPOWER_NAMES } from './types'
import { loadBest } from './store'

interface Props {
  results: ChallengeResult[]
  onRestart: () => void
}

function drawRadarChart(canvas: HTMLCanvasElement, results: ChallengeResult[]) {
  const ctx = canvas.getContext('2d')!
  const dpr = window.devicePixelRatio || 1
  const size = 300
  canvas.width = size * dpr
  canvas.height = size * dpr
  canvas.style.width = size + 'px'
  canvas.style.height = size + 'px'
  ctx.scale(dpr, dpr)

  const cx = size / 2
  const cy = size / 2
  const r = size / 2 - 40
  const n = results.length
  const angleStep = (Math.PI * 2) / n
  const startAngle = -Math.PI / 2

  // Background rings
  for (let ring = 1; ring <= 4; ring++) {
    ctx.beginPath()
    const rr = (r * ring) / 4
    for (let i = 0; i <= n; i++) {
      const a = startAngle + i * angleStep
      const x = cx + Math.cos(a) * rr
      const y = cy + Math.sin(a) * rr
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.strokeStyle = `rgba(99,102,241,${ring === 4 ? 0.3 : 0.1})`
    ctx.lineWidth = 1
    ctx.stroke()
  }

  // Spokes
  for (let i = 0; i < n; i++) {
    const a = startAngle + i * angleStep
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
    ctx.strokeStyle = 'rgba(99,102,241,0.15)'
    ctx.stroke()
  }

  // Data polygon
  ctx.beginPath()
  for (let i = 0; i <= n; i++) {
    const idx = i % n
    const a = startAngle + idx * angleStep
    const val = (results[idx].score / 100) * r
    const x = cx + Math.cos(a) * val
    const y = cy + Math.sin(a) * val
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
  }
  ctx.closePath()
  const grad = ctx.createLinearGradient(0, 0, size, size)
  grad.addColorStop(0, 'rgba(99,102,241,0.3)')
  grad.addColorStop(1, 'rgba(6,182,212,0.3)')
  ctx.fillStyle = grad
  ctx.fill()
  ctx.strokeStyle = '#6366f1'
  ctx.lineWidth = 2
  ctx.stroke()

  // Data points + labels
  for (let i = 0; i < n; i++) {
    const a = startAngle + i * angleStep
    const val = (results[i].score / 100) * r
    const x = cx + Math.cos(a) * val
    const y = cy + Math.sin(a) * val

    ctx.beginPath()
    ctx.arc(x, y, 4, 0, Math.PI * 2)
    ctx.fillStyle = '#06b6d4'
    ctx.fill()

    // Label
    const lx = cx + Math.cos(a) * (r + 22)
    const ly = cy + Math.sin(a) * (r + 22)
    ctx.fillStyle = '#94a3b8'
    ctx.font = '11px Rajdhani'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const meta = CHALLENGE_META[results[i].id]
    ctx.fillText(meta.icon + ' ' + results[i].score, lx, ly)
  }
}

export default function ResultsScreen({ results, onRestart }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [shareUrl, setShareUrl] = useState('')
  const best = loadBest()

  // Find dominant
  const dominant = results.reduce((a, b) => a.score >= b.score ? a : b)
  const superpowerInfo = SUPERPOWER_NAMES[dominant.id]

  useEffect(() => {
    if (canvasRef.current) drawRadarChart(canvasRef.current, results)
  }, [results])

  const handleShare = async () => {
    const text = `⚡ My superpower is ${superpowerInfo.title}!\n${results.map(r => `${CHALLENGE_META[r.id].icon} ${CHALLENGE_META[r.id].label}: ${r.score}%`).join('\n')}\n\nDiscover yours:`
    if (navigator.share) {
      try { await navigator.share({ text, url: window.location.href }) } catch {}
    } else {
      await navigator.clipboard.writeText(text + ' ' + window.location.href)
      setShareUrl('Copied!')
      setTimeout(() => setShareUrl(''), 2000)
    }
  }

  return (
    <div className="center-flex fade-in" style={{ minHeight: '100vh', padding: '1.5rem' }}>
      <p style={{ color: 'var(--accent2)', fontSize: '0.75rem', letterSpacing: 3, textTransform: 'uppercase' }}>Assessment Complete</p>
      
      <h1 style={{ fontSize: 'clamp(1.3rem, 4vw, 2rem)', textAlign: 'center' }}>
        Your Superpower:
      </h1>
      <div className="score-label" style={{ fontSize: 'clamp(2rem, 6vw, 3rem)' }}>
        {superpowerInfo.title}
      </div>
      <p style={{ color: 'var(--text-dim)', maxWidth: 400, textAlign: 'center', lineHeight: 1.6 }}>
        {superpowerInfo.description}
      </p>

      <canvas ref={canvasRef} className="challenge-canvas" />

      {/* Score breakdown */}
      <div style={{ width: '100%', maxWidth: 400 }}>
        {results.map(r => {
          const meta = CHALLENGE_META[r.id]
          const pb = best[r.id]
          return (
            <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span style={{ width: 30 }}>{meta.icon}</span>
              <span style={{ flex: 1, fontSize: '0.9rem' }}>{meta.label}</span>
              <div style={{ width: 100, height: 6, background: 'rgba(99,102,241,0.1)', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{ width: `${r.score}%`, height: '100%', background: `linear-gradient(90deg, var(--accent), var(--accent2))`, borderRadius: 3 }} />
              </div>
              <span style={{ width: 40, textAlign: 'right', fontSize: '0.9rem', fontFamily: 'Orbitron', color: r.id === dominant.id ? 'var(--accent2)' : 'var(--text-dim)' }}>
                {r.score}
              </span>
              {pb !== undefined && pb > r.score && (
                <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>PB: {pb}</span>
              )}
            </div>
          )
        })}
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button className="btn-primary" onClick={onRestart}>Train Again</button>
        <button className="btn-secondary" onClick={handleShare}>
          {shareUrl || '📋 Share Results'}
        </button>
      </div>

      <p style={{ color: 'var(--text-dim)', fontSize: '0.75rem', marginTop: '1rem' }}>
        Personal bests are saved locally
      </p>
    </div>
  )
}
