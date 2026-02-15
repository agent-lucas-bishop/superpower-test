import { useState, useEffect, useCallback } from 'react'
import type { ChallengeResult } from '../types'

const SYMBOLS = ['◆', '◇', '▲', '△', '●', '○', '■', '□', '★', '☆', '⬡', '⬢']
const GRID_SIZE = 4
const ROUNDS = 3

function generateGrid(): string[][] {
  return Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)])
  )
}

function changeOneCell(grid: string[][]): { newGrid: string[][]; row: number; col: number; oldSymbol: string; newSymbol: string } {
  const row = Math.floor(Math.random() * GRID_SIZE)
  const col = Math.floor(Math.random() * GRID_SIZE)
  const oldSymbol = grid[row][col]
  let newSymbol: string
  do { newSymbol = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)] } while (newSymbol === oldSymbol)
  const newGrid = grid.map(r => [...r])
  newGrid[row][col] = newSymbol
  return { newGrid, row, col, oldSymbol, newSymbol }
}

interface Props { onComplete: (r: ChallengeResult) => void }

export default function PatternChallenge({ onComplete }: Props) {
  const [phase, setPhase] = useState<'ready' | 'memorize' | 'answer' | 'feedback'>('ready')
  const [round, setRound] = useState(0)
  const [score, setScore] = useState(0)
  const [originalGrid, setOriginalGrid] = useState<string[][]>([])
  const [changedGrid, setChangedGrid] = useState<string[][]>([])
  const [changedCell, setChangedCell] = useState({ row: -1, col: -1 })
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null)
  const [correct, setCorrect] = useState<boolean | null>(null)

  const startRound = useCallback(() => {
    const grid = generateGrid()
    const { newGrid, row, col } = changeOneCell(grid)
    setOriginalGrid(grid)
    setChangedGrid(newGrid)
    setChangedCell({ row, col })
    setSelectedCell(null)
    setCorrect(null)
    setPhase('memorize')
    setTimeout(() => setPhase('answer'), 2000)
  }, [])

  useEffect(() => {
    if (phase === 'ready') return
  }, [phase])

  const handleCellClick = (row: number, col: number) => {
    if (phase !== 'answer' || selectedCell) return
    setSelectedCell({ row, col })
    const isCorrect = row === changedCell.row && col === changedCell.col
    setCorrect(isCorrect)
    if (isCorrect) setScore(s => s + 1)
    setPhase('feedback')
    setTimeout(() => {
      if (round + 1 >= ROUNDS) {
        const finalScore = score + (isCorrect ? 1 : 0)
        onComplete({ id: 'pattern', score: Math.round((finalScore / ROUNDS) * 100) })
      } else {
        setRound(r => r + 1)
        startRound()
      }
    }, 1200)
  }

  if (phase === 'ready') {
    return (
      <div className="center-flex">
        <p className="instruction">A grid of symbols will flash for 2 seconds. Memorize it. Then one symbol changes — find it.</p>
        <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>{ROUNDS} rounds</p>
        <button className="btn-primary" onClick={startRound}>Ready</button>
      </div>
    )
  }

  const grid = phase === 'memorize' ? originalGrid : changedGrid

  return (
    <div className="center-flex">
      <p style={{ color: 'var(--accent2)', fontSize: '0.85rem', letterSpacing: 2, textTransform: 'uppercase' }}>
        {phase === 'memorize' ? '⏳ Memorize...' : phase === 'answer' ? '🔍 What changed?' : correct ? '✅ Correct!' : '❌ Wrong'}
      </p>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Round {round + 1}/{ROUNDS}</p>
      <div style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
        gap: 4,
        maxWidth: 280,
        width: '100%',
        margin: '0.5rem auto',
      }}>
        {grid.map((row, ri) => row.map((sym, ci) => {
          const isChanged = phase === 'feedback' && ri === changedCell.row && ci === changedCell.col
          const isSelected = selectedCell?.row === ri && selectedCell?.col === ci
          return (
            <button
              key={`${ri}-${ci}`}
              onClick={() => handleCellClick(ri, ci)}
              style={{
                width: '100%',
                aspectRatio: '1',
                fontSize: 'clamp(1.2rem, 4vw, 1.8rem)',
                background: isChanged ? 'rgba(34,197,94,0.2)' : isSelected && !correct ? 'rgba(239,68,68,0.2)' : 'var(--bg)',
                border: isChanged ? '2px solid var(--success)' : isSelected ? '2px solid var(--danger)' : '1px solid rgba(99,102,241,0.15)',
                borderRadius: 4,
                color: 'var(--text)',
                cursor: phase === 'answer' ? 'pointer' : 'default',
                transition: 'all 0.15s',
              }}
            >
              {sym}
            </button>
          )
        }))}
      </div>
    </div>
  )
}
