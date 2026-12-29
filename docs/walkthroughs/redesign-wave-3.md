# Wave 3 Walkthrough: Stage C Complete (All 12 Vertical Fall Exercises)

**Status:** Complete — all 6 lessons and all 12 vertical-fall exercises in `السقوط الشاقولي` are built and verified.

## What Was Built
PDF pages rendered as PNGs via `pdftoppm` (`bac-exams.pdf` p. 9, p. 10, p. 15, p. 22) before coding.
- `src/engine/generate/wave3.ts` — Deterministic generators for the final 4 vertical-fall exercises:
  - **كيف تستقرّ سرعة الكرة؟** (`e25`, `/mechanics/exams/ball-velocity-plateau/`): linear drag, `m = 30 g`, `vℓ = 20 m/s`, `a0 = 9.8 m/s²`.
  - **قفزة المظلي من المروحية** (`e29`, `/mechanics/exams/helicopter-parachute-drop/`): linear drag, `m = 80 kg`, `vℓ = 50 m/s`, `τ = 5 s`.
  - **كرية تهبط في الهواء** (`e39`, `/mechanics/exams/small-ball-fall/`): linear drag, `vℓ = 2.0 m/s`, `τ = 0.2 s`.
  - **هبوط مسبار الأرصاد الجوية** (`e56`, `/mechanics/exams/weather-probe-fall/`): quadratic drag `f = k·v²`, `m = 2.5 kg`, `Π = 3 N`, `a0 = 8.6 m/s²`, `k = 1.32 kg/m`.
- `tests/unit/wave3-exams.test.ts` — 4 golden tests covering E25, E29, E39, E56.
- `src/lib/exams.ts` — Added `WAVE_3_EXAMS`, `EXTRA_VERTICAL_FALL_EXAMS`, and `ALL_VERTICAL_FALL_EXAMS` with English slugs and natural Modern Standard Arabic titles (zero internal codes).
- `src/components/exam/ExamRunner.tsx` — Wired `e25`, `e29`, `e39`, `e56`.
- `src/components/mechanics/ChapterPath.tsx` — Displays all 8 extra exercises (`WAVE_2_EXAMS` + `WAVE_3_EXAMS`) in the **«تمارين تطبيقية إضافية»** grid below the compact 2×5 snake path.

## Verification
- `bun run lint`: **pass** (0 errors, 0 warnings)
- `bun run typecheck`: **pass** (`astro check`: 101 files, 0 errors, 0 warnings, 0 hints)
- `bun run test`: **pass** (7 files, 35 tests)
- `bun run build`: **pass** (22 static routes built)
- `bunx playwright test tests/e2e/stage-c-vertical-fall.spec.ts --project=mobile-360`: **5 passed (9.7s)** across all 5 viewports.
