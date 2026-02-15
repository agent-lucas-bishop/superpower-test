export type ChallengeId = 'pattern' | 'time' | 'peripheral' | 'rhythm' | 'expression'

export interface ChallengeResult {
  id: ChallengeId
  score: number // 0-100
  raw?: number
}

export interface SuperpowerProfile {
  results: ChallengeResult[]
  dominant: {
    id: ChallengeId
    name: string
    title: string
    description: string
  }
  timestamp: number
}

export const CHALLENGE_ORDER: ChallengeId[] = ['pattern', 'time', 'peripheral', 'rhythm', 'expression']

export const CHALLENGE_META: Record<ChallengeId, { label: string; icon: string; color: string }> = {
  pattern: { label: 'Pattern Recognition', icon: '🔮', color: '#6366f1' },
  time: { label: 'Time Perception', icon: '⏱️', color: '#a855f7' },
  peripheral: { label: 'Peripheral Vision', icon: '👁️', color: '#06b6d4' },
  rhythm: { label: 'Rhythm', icon: '🥁', color: '#f59e0b' },
  expression: { label: 'Micro-Expression', icon: '🎭', color: '#ef4444' },
}

export const SUPERPOWER_NAMES: Record<ChallengeId, { title: string; description: string }> = {
  pattern: { title: 'Eagle Eye', description: 'You see what others miss. Your pattern recognition is extraordinary — you\'d spot the anomaly in the Matrix.' },
  time: { title: 'Time Lord', description: 'Your internal clock is uncannily accurate. You sense the flow of time like a sixth sense.' },
  peripheral: { title: 'Hawkeye', description: 'Nothing escapes your peripheral vision. You see threats and details that others never notice.' },
  rhythm: { title: 'Human Metronome', description: 'Your sense of rhythm is perfectly calibrated. You carry the beat in your bones.' },
  expression: { title: 'Empath', description: 'You read micro-expressions faster than most people blink. Deception doesn\'t stand a chance.' },
}
