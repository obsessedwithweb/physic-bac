# Stage C.2 / C.3 / C.4 Walkthrough: Pattern Layer & Phone Review Ready

**Status:** Complete — **STOP** for phone review before committing or starting the next chapter.

## What Was Built
- **Code-free `RecipeCard` (`src/components/pattern/RecipeCard.tsx`):** Removed internal `patternId` from visible heading, `aria-label`, and clipboard copy text. Raised text size to `text-base` (`>=16px`).
- **4-Level `HintLadder` (`src/components/pattern/HintLadder.tsx`):** Raised text size to `text-base`, added `max-h-36 overflow-y-auto` so revealing all 4 hints never causes page scroll on `390×844`, and added `data-testid="hint-ladder-btn"` / `hint-ladder-list`.
- **Wired into `ExamRunner` (`src/components/exam/ExamRunner.tsx`):** Every exercise question now has a 4-level Arabic hint ladder and writes every attempt to `savePatternAttempt(patternId, { mode: "solve", solved, hintsUsed, mistakeId })` in `localStorage` (`physic-bac-progress-v1`).
- **Recipe Card on every lesson `recap` screen (`src/lib/lessons.ts`, `src/components/lesson/LessonPlayer.tsx`, `lesson-1.yaml`–`lesson-6.yaml`):** Each of the 6 lessons now ends with a crisp 3-step copyable **«بطاقة الخطوات»** with zero internal codes.

## Screenshots (`docs/walkthroughs/stage-c/`)
- [`exam-hint-ladder-390x844.png`](./stage-c/exam-hint-ladder-390x844.png)
- [`exam-hint-ladder-1366x650.png`](./stage-c/exam-hint-ladder-1366x650.png)
- [`lesson-recap-recipe-390x844.png`](./stage-c/lesson-recap-recipe-390x844.png)

## Verification
- `bun run lint`: **pass** (0 errors, 0 warnings)
- `bun run typecheck`: **pass** (`astro check`: 101 files, 0 errors, 0 warnings, 0 hints)
- `bun run test`: **pass** (7 files, 35 tests)
- `bun run build`: **pass** (22 static routes built)
- `bunx playwright test tests/e2e/stage-c-vertical-fall.spec.ts --project=mobile-360`: **6 passed (11.2s)** across all 5 viewports, including hint ladder zero-scroll, `localStorage` persistence, and code-free `RecipeCard`.
- Note: `tests/e2e/rtl-math.spec.ts` also passed in the previous run (4/4).
