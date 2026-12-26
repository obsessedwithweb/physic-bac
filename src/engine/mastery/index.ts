export type MasteryLevel = "new" | "seen" | "guided" | "solo" | "mastered"

export interface PatternProgress {
  level: MasteryLevel
  consecutiveUnhinted: number
  lastAttemptAt: string
  mistakesHit: string[]
  reviewStep: number
}

export interface ProgressState {
  version: 1
  patterns: Record<string, PatternProgress>
}

export interface AttemptInput {
  mode: "watch" | "faded" | "solve"
  solved: boolean
  hintsUsed: number
  mistakeId?: string
  now?: string
}

const LEVELS: MasteryLevel[] = ["new", "seen", "guided", "solo", "mastered"]
const REVIEW_INTERVALS = [1, 3, 7, 16]

export function createInitialProgress(): ProgressState {
  return { version: 1, patterns: {} }
}

export function nextReviewDays(reviewStep: number): number {
  const idx = Math.max(0, Math.min(REVIEW_INTERVALS.length - 1, reviewStep - 1))
  return REVIEW_INTERVALS[idx]
}

export function recordAttempt(
  state: ProgressState,
  patternId: string,
  attempt: AttemptInput
): ProgressState {
  const existing: PatternProgress = state.patterns[patternId] ?? {
    level: "new",
    consecutiveUnhinted: 0,
    lastAttemptAt: attempt.now ?? new Date().toISOString(),
    mistakesHit: [],
    reviewStep: 0,
  }

  const mistakesHit = attempt.mistakeId
    ? Array.from(new Set([...existing.mistakesHit, attempt.mistakeId]))
    : existing.mistakesHit

  let level = existing.level
  let consecutiveUnhinted = existing.consecutiveUnhinted
  let reviewStep = existing.reviewStep

  if (attempt.mode === "watch") {
    if (level === "new") level = "seen"
  } else if (attempt.mode === "faded") {
    if (attempt.solved && (level === "new" || level === "seen")) {
      level = "guided"
    }
  } else if (attempt.mode === "solve") {
    if (attempt.solved && attempt.hintsUsed === 0) {
      consecutiveUnhinted += 1
      reviewStep = Math.min(REVIEW_INTERVALS.length, reviewStep + 1)
      level = consecutiveUnhinted >= 2 ? "mastered" : "solo"
    } else if (attempt.solved) {
      // Solved with hints does not count toward mastery.
      consecutiveUnhinted = 0
      if (level === "new" || level === "seen") level = "guided"
    } else {
      consecutiveUnhinted = 0
      const idx = LEVELS.indexOf(level)
      level = LEVELS[Math.max(1, idx - 1)]
      reviewStep = Math.max(0, reviewStep - 1)
    }
  }

  return {
    version: 1,
    patterns: {
      ...state.patterns,
      [patternId]: {
        level,
        consecutiveUnhinted,
        lastAttemptAt: attempt.now ?? new Date().toISOString(),
        mistakesHit,
        reviewStep,
      },
    },
  }
}

export function exportProgress(state: ProgressState): string {
  const json = JSON.stringify(state)
  const bytes = new TextEncoder().encode(json)
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return `PB1:${btoa(binary)}`
}

export function importProgress(code: string): ProgressState | null {
  try {
    const trimmed = code.trim()
    if (!trimmed.startsWith("PB1:")) return null
    const binary = atob(trimmed.slice(4))
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as unknown
    if (
      !parsed ||
      typeof parsed !== "object" ||
      (parsed as { version?: unknown }).version !== 1 ||
      typeof (parsed as { patterns?: unknown }).patterns !== "object" ||
      (parsed as { patterns?: unknown }).patterns === null
    ) {
      return null
    }
    return parsed as ProgressState
  } catch {
    return null
  }
}
