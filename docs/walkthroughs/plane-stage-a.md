# Plane Chapter Stage A Walkthrough

**Status:** Complete — **STOP** waiting for user approval before Stage B.

## Built
- **Fix 0A (zero answer leak):** [`src/components/exam/ExamRunner.tsx`](../../src/components/exam/ExamRunner.tsx)
  - Removed `needsSciInput`, `stepSize`, `adjustInput`, `insertSciNotation`, and the `−`/`+` stepper buttons.
  - Replaced with a neutral `inputMode="decimal"` field (`placeholder="0,0"`), a constant `−` key (for iPhone decimal keyboards), and a constant `×10^` key that never fills an exponent. Both buttons use `onMouseDown={(e) => e.preventDefault()}` + refocus at end so typing continues seamlessly.
- **Config-driven `MathKeypad`:** [`keypad-config.ts`](../../src/components/inputs/keypad-config.ts), [`MathKeypad.tsx`](../../src/components/inputs/MathKeypad.tsx)
  - Fixed chapter-level key config (`MECHANICS_KEYPAD_CONFIG`), live KaTeX preview (`2,04 × 10^-4`), unit chips with plausible distractors (`N`, `N·s`, `kg/m`, `m/s²`), physical keyboard support, and read-only display trigger so the mobile OS keyboard never opens.
  - Demonstrated inside a full calm exercise screen at `390×844` and `1366×650` with zero page scroll (Amendment C).
- **Snapping `GraphReader`:** [`GraphReader.tsx`](../../src/components/inputs/GraphReader.tsx)
  - Forced-light millimetre-paper SVG (`d3-scale`) with grid-subdivision snapping, pointer capture dragging, and keyboard arrow nudging (`Shift` = major step).
  - Hides coordinates while dragging (dashed guide lines only); reveals snapped coordinates only after confirming (Amendment B).
- **First `PlaneLabScene`:** [`plane-lab-math.ts`](../../src/components/design/plane-lab-math.ts), [`PlaneLabScene.tsx`](../../src/components/design/PlaneLabScene.tsx)
  - Layered SVG bench (studio backdrop for light/dark themes, floor contact shadow, wedge thickness, metre ruler, angle arc + draggable top vertex snapping every `5°`, swappable `جليد` / `خشب` / `مطاط` surface materials, wooden crate with metal corners).
  - Surface chips show `f` in Newtons (`0 N`, `4 N`, `12 N`), plus a `تحليل P` toggle splitting `P` into `Px` and `Py` (Amendment D).
  - Static friction balances `Px = m·g·sin α` exactly when `Px <= f_max`, so forces sum to zero (Amendment A).
  - Single `requestAnimationFrame` loop updating crate SVG transform directly via ref; stops when offscreen via `IntersectionObserver`. Single `<canvas>` overlay draws strobe ghost outlines and sliding dust particles (reduced-motion shows static strobe frames).
- **Rebuilt `/design/` showcase & cleanup:**
  - Replaced old mockups with [`PlaneStageAShowcase.tsx`](../../src/components/design/PlaneStageAShowcase.tsx) on [`src/pages/design/index.astro`](../../src/pages/design/index.astro).
  - Deleted `src/components/design/DesignScreens.tsx` and `tests/e2e/design-stage-a.spec.ts`. Kept `DesignMascot.tsx` because `LessonPlayer.tsx` and `ChapterPath.tsx` import it.
  - Verified nothing in `src/` links to `/design/`.
  - Added `docs/walkthroughs/plane-stage-a/*.mp4` and `*.webm` to `.gitignore`.

## Tested
- `bun run lint` — **pass** (0 errors, 0 warnings)
- `bun run typecheck` — **pass** (`astro check`: 106 files, 0 errors, 0 warnings, 0 hints)
- `bun run test` — **pass** (8 files, 41 unit tests, including [`tests/unit/answer-leak-and-keypad.test.ts`](../../tests/unit/answer-leak-and-keypad.test.ts))
- `bun run build` — **pass** (22 static routes built)
- `bunx playwright test tests/e2e/plane-stage-a.spec.ts --project=mobile-360` — **pass** (3/3):
  - Live Fix 0A test comparing `/mechanics/exams/E10/` (`a0 = 10`) vs `/mechanics/exams/hailstone-fall/` (`k = 2.04×10^-4`).
  - Zero page scroll across `keypad` (closed & open), `reader`, and `lab` at `390×844` and `1366×650`.
  - Static friction equilibrium, `تحليل P` toggle, `GraphReader` hidden-until-confirm + keyboard nudge, and `MathKeypad` scientific notation + unit chip selection.

## Videos Recorded (local, gitignored)
- `docs/walkthroughs/plane-stage-a/plane-stage-a-390.mp4` (`390×844`, 9.8 s, H.264)
- `docs/walkthroughs/plane-stage-a/plane-stage-a-1366.mp4` (`1366×650`, 10.08 s, H.264)

### Video & Screenshot Review Fixes
- Fixed SVG/canvas misalignment on `PlaneLabScene` by wrapping both in an aspect-locked container-query box (`min(100cqw, calc(100cqh * 520 / 300))`).
- Added dark stroke halos and inward offsets on the `0m` and `4m` ruler labels and `α` label so every label stays readable across viewports.
- Tightened `MathKeypad` unit chip padding so all 4 chips fit on one row at `390px`.
- Minor observation from the final video (`00:09`): when the crate reaches `x = 4m` at the foot of the slope, the scaled `P` arrow extends slightly below the floor slab. We can add extra vertical floor clearance in Stage B if desired.

## Skipped
- Full `src/engine/physics/plane.ts` model, missions 1–3, lessons 5–6, and exercise E11 are scheduled for Stage B.
- Did not commit Stage A changes yet.
