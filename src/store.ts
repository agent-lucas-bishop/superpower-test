import type { ChallengeId, ChallengeResult } from './types'

const STORAGE_KEY = 'superpower-best'

export function saveBest(results: ChallengeResult[]): void {
  const prev = loadBest()
  const merged: Partial<Record<ChallengeId, number>> = {}
  for (const r of results) {
    merged[r.id] = Math.max(r.score, prev[r.id] ?? 0)
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(merged))
}

export function loadBest(): Partial<Record<ChallengeId, number>> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
  } catch { return {} }
}
