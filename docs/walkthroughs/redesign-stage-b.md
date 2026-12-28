# Redesign Stage B Walkthrough: One Complete Slice

**Status:** Complete — waiting for user approval before Stage C.

## What Was Built

### 1. Shared Screen Shell (`src/layouts/focus.astro`, `src/components/shell/FocusScreenShell.tsx`)
- Added the approved layout rules to `docs/redesign-brief.md`.
- Implemented a single `100dvh` grid shell (`auto` progress header, `minmax(0,1fr)` content, `auto` action button) with zero page scroll.
- Below `1024px`: single column, responsive SVG figures scaling with `max-h-full` (no fixed pixel heights), fixed bottom CTA. If `360×640` cannot fit everything, only the content area scrolls.
- From `1024px` (`lg:`): centered `max-w-[1100px]` two-column CSS Grid splitting the figure on one side and question + choices + action button on the other using `lg:contents` (single button DOM node).
- Enforces minimum `16px` (`text-base`) text throughout.
- Two visual variants on the exact same layout: `lesson` («تفاعلي بارز», indigo `#4338CA` pressed buttons, mascot **نقطة**) and `exam` («مرسم واضح» calm paper `#FAFAF9`, ink `#111827`).

### 2. Lesson Schema, Player, & Content
- `src/lib/lessons.ts` — Zod schema (`hook`, `predict`, `explore`, `name`, `check`, `worked`, `recap`; 6–10 screens per lesson).
- `src/content/chapters/mechanics/lessons/lesson-1.yaml` — *لماذا لا يستمر المظلي في التسارع؟* (7 screens, slug `regimes`).
- `src/content/chapters/mechanics/lessons/lesson-3.yaml` — *كيف نتنبأ بسرعته؟* (7 screens, slug `differential-equation`, E10 situation).
- `src/components/lesson/LessonFigures.tsx` — Responsive `viewBox` SVGs (`ParachutistSvg`, `VTPlotSvg`, `AVPlotSvg`, `MiniCurveSvg`) powered by `src/engine/`, with haloed `f`/`P` labels and proper `vℓ` subscript.
- `src/components/lesson/LessonPlayer.tsx` — Renders any Zod-validated lesson in `FocusScreenShell`, saves current screen and completed lessons in `src/stores/progress.ts` (`useLessonProgress`, hydration-safe `useSyncExternalStore`), zero-penalty retries with reason, and short completion banner.
- `src/pages/mechanics/lessons/[slug].astro` — Static dynamic route (`getStaticPaths`) so adding lessons requires no new page code.

### 3. Calm Exam E10 Exercise
- `src/components/exam/E10ExamRunner.tsx` — Rebuilt on `FocusScreenShell` (`variant="exam"`), collapsible statement (`المعطيات: m = 100 kg · g = 10 m/s²`), always-visible current question, 3 questions computed from `src/engine/` (`a0`, `vℓ`, `k`), LTR equation input row, and `"أعطني أرقاماً جديدة"` after finishing.
- `src/pages/mechanics/exams/E10.astro` — Uses `FocusLayout`.

### 4. Chapter Path & Honest Counts
- `src/components/mechanics/ChapterPath.tsx` — «تفاعلي بارز» with mascot **نقطة**, progress badge written as `«0 من 8»`, single «متابعة» button, **no inner scroll box**.
  - `>=1024px`: 4-per-row snake layout (all 8 nodes visible at `1366×650` and larger).
  - `<1024px`: vertical winding path with normal page scroll, scrolled to the current node on load.
- `src/pages/mechanics/index.astro` — Renders `ChapterPath`.
- `src/pages/index.astro` — Honest published counts (`2 دروس متاحة`, `1 تمرين تطبيقي`, `قريباً`).
- `src/layouts/main.astro` — Removed `المرحلة 1` from the footer.

## Key Gotchas Fixed
- **YAML colon inside unquoted Arabic string:** Quoted `body` in `lesson-1.yaml` screen `l1-recap`.
- **KaTeX inside `truncate`:** Replaced `<span className="truncate">` on the E10 collapsible statement button with `flex flex-wrap items-center gap-x-2 gap-y-0.5` after screenshot inspection caught `m = 100 kg · g = 10 m/s²` clipping/collapsing on `390×844` and `1366×650`.

## Screenshots (`docs/walkthroughs/stage-b/`)
- [`path-390x844.png`](./stage-b/path-390x844.png) & [`path-1366x650.png`](./stage-b/path-1366x650.png)
- [`lesson1-predict-390x844.png`](./stage-b/lesson1-predict-390x844.png) & [`lesson1-predict-1366x650.png`](./stage-b/lesson1-predict-1366x650.png)
- [`exam-e10-390x844.png`](./stage-b/exam-e10-390x844.png) & [`exam-e10-1366x650.png`](./stage-b/exam-e10-1366x650.png)

## Verification
- `bun run lint`: **pass** (0 errors, 0 warnings)
- `bun run typecheck`: **pass** (`astro check`: 87 files, 0 errors, 0 warnings, 0 hints)
- `bun run test`: **pass** (4 files, 22 unit tests)
- `bun run build`: **pass** (7 static routes built)
- `bunx playwright test tests/e2e/stage-b-layout.spec.ts --project=mobile-360`: **5 passed (4.7s)** across `360×640`, `390×844`, `768×1024`, `1366×650`, and `1920×920` (no page scroll on lesson/exercise screens; figure, question, choices, and CTA in view except `360×640` content scroll; `0 من 8` badge; zero internal codes or `"المرحلة"`; all 8 snake nodes visible at `1366×650`+).
