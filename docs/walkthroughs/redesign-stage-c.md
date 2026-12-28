# Redesign Stage C Walkthrough: Complete Vertical Fall Unit (Wave 1)

**Status:** Complete — waiting for user review before committing / starting Stage C.2 or the next chapter.

## What Was Built

### 1. PDF-Verified Engine Generators & Mistake Diagnosis (`src/engine/`)
Source PDF pages (`docs/data/mechanic/bac-exams.pdf` pages 5, 21, 23) were rendered with `pdftoppm` and inspected as images before coding. Caught and corrected an assumption in the draft plan: **E54 uses linear drag `f = k·v`**, not quadratic.
- `src/engine/generate/e13.ts` — Bac 2010 RT/MT (`m = 19 g`, `g = 9.8`, `Π = 0.0198 N`, `vℓ = 1.14 m/s`, `k = 0.146 kg/s`; guards against PDF error `0.16`).
- `src/engine/generate/e54.ts` — Bac 2017 SE (`m = 2.6 g`, `g = 9.8`, `ρ_air = 1.3`, `V = 3.6e-4 m³`, `a0 = 8.04 m/s²`, `vℓ = 6.0 m/s`, `k = 3.48e-3 kg/s`; guards against PDF error `3.84e-3`).
- `src/engine/generate/e58.ts` — Bac 2018 RT/MT (`m = 20 g`, `g = 10`, `vℓ = 3.0 m/s`, `τ = 1.0 s`, `k = 0.020 kg/s`, `Π = 0.14 N`).
- `src/engine/diagnose/index.ts` — Added `forgotBuoyancyForA0`, `forgotBuoyancyForK`, and `readLastPointNotAsymptote`.
- `tests/unit/stage-c-exams.test.ts` — 5 golden & diagnosis tests.

### 2. Interactive Figures & Upgraded `LessonPlayer`
- `src/lib/lessons.ts` — Extended with 4 new figure types (`buoyancy-sphere`, `mass-k-vt`, `graph-workshop`, `vacuum-compare`) and multi-control `exploreControls` (`slider` / `toggle`).
- `src/components/lesson/LessonFigures.tsx` — Added responsive `viewBox` SVGs (`BuoyancySphereSvg`, `MassAndKExploreSvg`, `GraphWorkshopSvg`, `VacuumCompareSvg`) powered by `d3-scale` + `VerticalMotion`.
- `src/components/lesson/LessonPlayer.tsx` — Supports all 9 figures and multi-control explore screens, keeping `FocusScreenShell` (`variant="lesson"`), minimum `16px` text, zero-penalty retries, and device persistence.

### 3. Lessons 2, 4, 5, and 6 (All 6 Lessons Complete)
- `src/content/chapters/mechanics/lessons/lesson-1.yaml` — updated `nextHref` → `forces-buoyancy`.
- `src/content/chapters/mechanics/lessons/lesson-2.yaml` — *ما الذي يشدّه وما الذي يقاومه؟* (`forces-buoyancy`, 7 screens, buoyancy sphere slider + toggle).
- `src/content/chapters/mechanics/lessons/lesson-3.yaml` — updated `nextHref` → `terminal-velocity`.
- `src/content/chapters/mechanics/lessons/lesson-4.yaml` — *إلى أين تصل السرعة؟* (`terminal-velocity`, 7 screens, `m` & `k` sliders with ghost reference curve).
- `src/content/chapters/mechanics/lessons/lesson-5.yaml` — *كيف نقرأ ذلك من بيان؟* (`reading-graphs`, 7 screens, tangent / asymptote / `τ` toggles).
- `src/content/chapters/mechanics/lessons/lesson-6.yaml` — *وماذا لو أزلنا الهواء؟* (`free-fall`, 7 screens, air vs vacuum comparison toggle).

### 4. Generalized Calm-Paper `ExamRunner` & Arabic-Friendly Wave 1 Exercises
- `src/lib/exams.ts` & `src/components/exam/ExamRunner.tsx` — Reuses `FocusScreenShell` (`variant="exam"`, `#FAFAF9` paper), supports both `a(v)` and `v(t)` plots, `τ` tangent overlay, engine-backed mistake diagnosis, and `"أعطني أرقاماً جديدة"` after finishing. Automatically hides `Π` from the collapsible statement when a question asks for `Π`.
- `src/pages/mechanics/exams/E10.astro` (kept as route alias) & `src/pages/mechanics/exams/[slug].astro`:
  - **المظلي ومنحنى التسارع** (`/mechanics/exams/E10/`)
  - **سقوط الجسم وتأثير الهواء** (`/mechanics/exams/falling-body-air/`)
  - **الكرة الخفيفة ودافعة أرخميدس** (`/mechanics/exams/light-sphere-drag/`)
  - **هبوط البالون والزمن المميز** (`/mechanics/exams/air-balloon-fall/`)
- `src/stores/progress.ts` — Added backwards-compatible `completedExams: string[]` + `markExamCompleted(slug)`.

### 5. Dynamic Chapter Path, Skip Quiz & Honest Counts
- `src/lib/mechanics-path.ts` — Single source of truth for the 10-node path (`6` lessons + `4` exercises) and `getMechanicsCounts()`.
- `src/components/mechanics/SkipQuizDialog.tsx` — 3-question **«اختبار سريع للتخطّي»** dialog on `/mechanics/`.
- `src/components/mechanics/ChapterPath.tsx` — Compact **2 rows × 5** snake layout on desktop (`>=1024px`, all 10 visible at `1366×650`+), vertical page scroll on phones, `«X من 10»` Arabic progress badge.
- `src/pages/index.astro` — Counts computed from `getMechanicsCounts()` (`6 دروس تفاعلية`, `4 تمارين تطبيقية`).
- Left `E10Workbench.tsx` and `PatternPlayer.tsx` untouched for reference as requested.

## Polish Fixes Applied After Screenshot Inspection
- Added `direction="rtl"` to the Arabic `% مغمورة` label inside `BuoyancySphereSvg`.
- Defaulted `tau: true` in `LessonPlayer.tsx` so Lesson 5's `graph-workshop` displays tangent, asymptote, and `τ` together initially.

## Screenshots (`docs/walkthroughs/stage-c/`)
- [`path-390x844.png`](./stage-c/path-390x844.png), [`path-1366x650.png`](./stage-c/path-1366x650.png), [`skip-quiz-390x844.png`](./stage-c/skip-quiz-390x844.png)
- [`lesson-forces-buoyancy-explore-390x844.png`](./stage-c/lesson-forces-buoyancy-explore-390x844.png), [`lesson-forces-buoyancy-explore-1366x650.png`](./stage-c/lesson-forces-buoyancy-explore-1366x650.png)
- [`lesson-terminal-velocity-explore-390x844.png`](./stage-c/lesson-terminal-velocity-explore-390x844.png)
- [`lesson-reading-graphs-explore-390x844.png`](./stage-c/lesson-reading-graphs-explore-390x844.png), [`lesson-reading-graphs-explore-1366x650.png`](./stage-c/lesson-reading-graphs-explore-1366x650.png)
- [`lesson-free-fall-explore-390x844.png`](./stage-c/lesson-free-fall-explore-390x844.png)
- [`exam-falling-body-air-390x844.png`](./stage-c/exam-falling-body-air-390x844.png), [`exam-light-sphere-drag-390x844.png`](./stage-c/exam-light-sphere-drag-390x844.png), [`exam-air-balloon-fall-390x844.png`](./stage-c/exam-air-balloon-fall-390x844.png)

## Verification
- `bun run lint`: **pass** (0 errors, 0 warnings)
- `bun run typecheck`: **pass** (`astro check`: 97 files, 0 errors, 0 warnings, 0 hints)
- `bun run test`: **pass** (5 files, 27 tests)
- `bun run build`: **pass** (14 static routes built)
- Playwright (`stage-c-vertical-fall.spec.ts`, `stage-b-layout.spec.ts`, `rtl-math.spec.ts`): **14 passed** across `360×640`, `390×844`, `768×1024`, `1366×650`, and `1920×920`.
