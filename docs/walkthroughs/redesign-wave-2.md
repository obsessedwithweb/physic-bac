# Wave 2 Walkthrough: Additional Vertical Fall Exercises

**Status:** Complete — waiting for user review before committing.

## What Was Built
PDF pages rendered as PNGs via `pdftoppm` (`bac-exams.pdf` p. 2, p. 5, p. 7, p. 12) before coding.
- `src/engine/generate/wave2.ts` — Deterministic generators for 4 verified vertical-fall exam exercises:
  - **تجربة هويغنز وسقوط البالون** (`e06`, `/mechanics/exams/huygens-balloon/`): linear drag, `vℓ = 2.5 m/s`, `τ = 0.25 s`.
  - **تجربة الكاميرا وسرعة السقوط** (`e14`, `/mechanics/exams/webcam-fall-study/`): linear drag, `vℓ = 19.6 m/s`, `a0 = 9.8 m/s²`, `τ = 2.0 s`.
  - **الكرة المطاطية والاحتكاك التربيعي** (`e21`, `/mechanics/exams/rubber-ball-quadratic/`): quadratic drag `f = k·v²` with buoyancy `Π ≈ 1.80e-4 N`.
  - **سقوط حبة البرد** (`e32`, `/mechanics/exams/hailstone-fall/`): quadratic drag `f = k·v²`, `vℓ = 25 m/s`, `k ≈ 2.04e-4 kg/m`.
- `tests/unit/wave2-exams.test.ts` — 4 golden tests covering E06, E14, E21, E32.
- `src/lib/exams.ts` — Added `WAVE_2_EXAMS` and `ALL_VERTICAL_FALL_EXAMS`.
- `src/components/exam/ExamRunner.tsx` — Wired `e06`, `e14`, `e21`, `e32`.
- `src/pages/mechanics/exams/[slug].astro` — Generates static routes for all 8 vertical-fall exercises.
- `src/components/mechanics/ChapterPath.tsx` — Added a clean **«تمارين تطبيقية إضافية»** grid below the compact 2×5 snake path (keeping all 10 core path nodes visible at `1366×650`).

## Verification
- `bun run lint`: **pass** (0 errors, 0 warnings)
- `bun run typecheck`: **pass** (`astro check`: 99 files, 0 errors, 0 warnings, 0 hints)
- `bun run test`: **pass** (6 files, 31 tests)
- `bun run build`: **pass** (18 static routes built)
- `bunx playwright test tests/e2e/stage-c-vertical-fall.spec.ts --project=mobile-360`: **5 passed (9.3s)** across all 5 viewports.
