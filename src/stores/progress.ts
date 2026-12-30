import { useSyncExternalStore } from "react"
import { persistentAtom } from "@nanostores/persistent"

import {
  createInitialProgress,
  recordAttempt,
  type AttemptInput,
  type MasteryLevel,
  type ProgressState,
} from "@/engine/mastery"

const EMPTY_PROGRESS = createInitialProgress()

const STORAGE_KEY = "physic-bac-progress-v1"

function safeEncode(value: ProgressState): string {
  return JSON.stringify(value)
}

function safeDecode(raw: string): ProgressState {
  try {
    const parsed = JSON.parse(raw) as unknown
    if (
      parsed &&
      typeof parsed === "object" &&
      (parsed as { version?: unknown }).version === 1 &&
      typeof (parsed as { patterns?: unknown }).patterns === "object" &&
      (parsed as { patterns?: unknown }).patterns !== null
    ) {
      return parsed as ProgressState
    }
  } catch {
    // Corrupted or unavailable storage falls back to initial progress.
  }
  return createInitialProgress()
}

const memoryStorage: Record<string, string> = {}

function createSafeStorage(): Storage | undefined {
  if (typeof window === "undefined") return undefined
  try {
    const testKey = "__pb_probe__"
    window.localStorage.setItem(testKey, "1")
    window.localStorage.removeItem(testKey)
    return window.localStorage
  } catch {
    return {
      get length() {
        return Object.keys(memoryStorage).length
      },
      clear() {
        for (const k of Object.keys(memoryStorage)) delete memoryStorage[k]
      },
      getItem(key: string) {
        return memoryStorage[key] ?? null
      },
      key(index: number) {
        return Object.keys(memoryStorage)[index] ?? null
      },
      removeItem(key: string) {
        delete memoryStorage[key]
      },
      setItem(key: string, value: string) {
        memoryStorage[key] = value
      },
    }
  }
}

export const progressStore = persistentAtom<ProgressState>(
  STORAGE_KEY,
  createInitialProgress(),
  {
    encode: safeEncode,
    decode: safeDecode,
    listen: true,
    ...(typeof window !== "undefined" ? { storage: createSafeStorage() } : {}),
  }
)

export function useProgress(): ProgressState {
  return useSyncExternalStore(
    (onStoreChange) => progressStore.listen(onStoreChange),
    () => progressStore.get(),
    () => EMPTY_PROGRESS
  )
}

export function savePatternAttempt(patternId: string, attempt: AttemptInput) {
  const next = recordAttempt(progressStore.get(), patternId, attempt)
  progressStore.set(next)
}

export function getMasteryLevel(
  state: ProgressState,
  patternId: string
): MasteryLevel {
  return state.patterns[patternId]?.level ?? "new"
}

export const MASTERY_LABELS_AR: Record<MasteryLevel, string> = {
  new: "جديد",
  seen: "شوهد",
  guided: "موجّه",
  solo: "فردي (1/2)",
  mastered: "متقَن",
}

const LESSON_KEY = "physic-bac-lessons-v1"

export interface LessonProgressState {
  /** Last visited 0-based screen index per lesson slug */
  screenBySlug: Record<string, number>
  /** Slugs of completed lessons */
  completed: string[]
  /** Slugs of completed exam exercises */
  completedExams: string[]
  /** IDs of completed interactive lab missions */
  completedMissions: string[]
  /** IDs of completed «علّمه» teach-back challenges */
  completedTeach: string[]
}

const EMPTY_LESSONS: LessonProgressState = {
  screenBySlug: {},
  completed: [],
  completedExams: [],
  completedMissions: [],
  completedTeach: [],
}

function safeDecodeLessons(raw: string): LessonProgressState {
  try {
    const parsed = JSON.parse(raw) as unknown
    if (
      parsed &&
      typeof parsed === "object" &&
      typeof (parsed as LessonProgressState).screenBySlug === "object" &&
      Array.isArray((parsed as LessonProgressState).completed)
    ) {
      const p = parsed as Partial<LessonProgressState>
      return {
        screenBySlug: p.screenBySlug ?? {},
        completed: p.completed ?? [],
        completedExams: Array.isArray(p.completedExams) ? p.completedExams : [],
        completedMissions: Array.isArray(p.completedMissions)
          ? p.completedMissions
          : [],
        completedTeach: Array.isArray(p.completedTeach) ? p.completedTeach : [],
      }
    }
  } catch {
    // Fallback to empty progress.
  }
  return {
    screenBySlug: {},
    completed: [],
    completedExams: [],
    completedMissions: [],
    completedTeach: [],
  }
}

export const lessonProgressStore = persistentAtom<LessonProgressState>(
  LESSON_KEY,
  {
    screenBySlug: {},
    completed: [],
    completedExams: [],
    completedMissions: [],
    completedTeach: [],
  },
  {
    encode: (v) => JSON.stringify(v),
    decode: safeDecodeLessons,
    listen: true,
    ...(typeof window !== "undefined" ? { storage: createSafeStorage() } : {}),
  }
)

export function useLessonProgress(): LessonProgressState {
  return useSyncExternalStore(
    (onStoreChange) => lessonProgressStore.listen(onStoreChange),
    () => lessonProgressStore.get(),
    () => EMPTY_LESSONS
  )
}

export function saveLessonScreen(slug: string, index: number) {
  const cur = lessonProgressStore.get()
  lessonProgressStore.set({
    ...cur,
    screenBySlug: { ...cur.screenBySlug, [slug]: index },
  })
}

export function markLessonCompleted(slug: string) {
  const cur = lessonProgressStore.get()
  if (cur.completed.includes(slug)) return
  lessonProgressStore.set({
    ...cur,
    completed: [...cur.completed, slug],
  })
}

export function markExamCompleted(slug: string) {
  const cur = lessonProgressStore.get()
  if (cur.completedExams.includes(slug)) return
  lessonProgressStore.set({
    ...cur,
    completedExams: [...cur.completedExams, slug],
  })
}

export function markMissionCompleted(id: string) {
  const cur = lessonProgressStore.get()
  if (cur.completedMissions.includes(id)) return
  lessonProgressStore.set({
    ...cur,
    completedMissions: [...cur.completedMissions, id],
  })
}

export function markTeachCompleted(id: string) {
  const cur = lessonProgressStore.get()
  if (cur.completedTeach.includes(id)) return
  lessonProgressStore.set({
    ...cur,
    completedTeach: [...cur.completedTeach, id],
  })
}
