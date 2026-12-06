export const LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const

export type Level = (typeof LEVELS)[number]

export function formatLevel(level: string) {
  return level.charAt(0) + level.slice(1).toLowerCase()
}

export function formatDuration(totalSeconds: number) {
  const minutes = Math.max(1, Math.round(totalSeconds / 60))
  return `${minutes} min`
}
