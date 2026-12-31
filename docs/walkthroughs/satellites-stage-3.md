# Satellites Stage 3 Walkthrough (`docs/walkthroughs/satellites-stage-3.md`)

Scope: **Stage 3** of «حركة الكواكب والأقمار» — all 7 remaining dedicated orbit SVG figures, Lessons 2–8 (9 screens each with dimensional analysis in L2 & L5, embedded mission, and embedded «علّمه» teach-back), unlocking all 8 lessons on `/mechanics/`, and 5-viewport Playwright verification.

## What Was Built
1. **7 Dedicated Deep-Space SVG Figures (`src/components/lesson/OrbitFigures.tsx`)**
   - `OrbitGravitySvg` (`orbit-gravity`): gravity arrow shrinks as `1/r²` with live `g/g₀` and `h` readout from `CircularOrbit`.
   - `OrbitCentripetalSvg` (`orbit-centripetal`): vector subtraction `Δv = v₂ − v₁` showing center-pointing `aₙ = v²/r`.
   - `OrbitSpeedSvg` (`orbit-speed`): circular orbital speed `v = √(GM/r)` with altitude & satellite mass controls demonstrating mass independence.
   - `OrbitKeplerPlotSvg` (`orbit-kepler-plot`): linear `T² = f(r³)` plot driven by `CircularOrbit.keplerConstant`.
   - `OrbitFramesSvg` (`orbit-frames`): toggle between geocentric (`الأيقونة مكبّرة`) and heliocentric (`ليس بالمقياس`).
   - `OrbitGeostationarySvg` (`orbit-geostationary`): equatorial plane vs inclined orbit drift.
   - `OrbitEllipseAreasSvg` (`orbit-ellipse-areas`): equal-time swept sectors near periapsis & apoapsis with live `e` and `vₚ/vₐ` readout.
2. **Lessons 2–8 (`src/content/chapters/mechanics/lessons/lesson-orbit-2..8.yaml`)**
   - 9 screens each (`hook` → `predict` → `explore` with `exploreGoal` → `name` → `check` → `worked` → `mission` → `teach` → `recap`).
   - Dimensional analysis practiced inside **L2** (`[G] = M⁻¹ L³ T⁻²`) and **L5** (`[T²/r³] = T² L⁻³`).
   - All **5 missions** and all **5 «علّمه» items** are wired across Lessons 1–8 (enforced by unit test).
3. **Inline Mission 4 Support & Path Unlock**
   - `src/components/lesson/LessonPlayer.tsx`: wires all 7 figures and adds an inline mass guess input for `weigh-unknown-planet` inside Lesson 5.
   - `src/lib/mechanics-path.ts`: unlocks Lessons 2–8 (removing `comingSoon`), leaving only the Stage 4 exam checkpoint as `قريباً`.
4. **Tests**
   - `tests/unit/orbit-lessons-and-missions.test.ts`: enforces 8 orbit lessons, strict figure isolation, and confirms every mission & «علّمه» item is wired.
   - `tests/e2e/satellites-stage-3.spec.ts`: verifies path count (`8 دروس تفاعلية`), zero page scroll across all 5 viewports (`360×640`, `390×844`, `768×1024`, `1366×650`, `1920×920`), zero forbidden codes, and screenshots hook + explore screens at `360×800`.

## Visual & YAML Bugs Caught & Fixed
- **YAML escape sequences:** Single-quoted LaTeX strings in `lesson-orbit-2.yaml` and `lesson-orbit-5.yaml` so `\cdot`, `\frac`, `\mathrm`, `\left` parse literally.
- **`OrbitGravitySvg`:** Raised `r = 1,1 Rₜ` above Earth's atmosphere glow with a dark halo; isolated `1/r²` with Unicode LTR isolates (`\u20661/r²\u2069`) so RTL renders `1/r²` instead of `r²/1`.
- **`OrbitCentripetalSvg`:** Repositioned `v₂` label inside the orbit circle so it never touches the vector-subtraction box border.
- **`OrbitEllipseAreasSvg`:** Shrunk semi-major axis (`aPx: 122 → 104`) and moved `حضيض`/`أوج` labels clear of the ellipse path.

## Verification Results
- `bun run lint` — **0 errors, 0 warnings** (123 files)
- `bun run typecheck` (`bun check` + `astro check`) — **0 errors, 0 warnings, 0 hints** (128 files)
- `bun run test` (`vitest run`) — **12 test files, 78/78 passed**
- `bun run build` — **46 static pages built**
- `bunx playwright test tests/e2e/satellites-stage-3.spec.ts --project=mobile-360` — **3/3 passed** (screenshots saved in `docs/walkthroughs/satellites-stage-3/`)

## Deferred to Stage 4
- All 17 satellite exam exercises (`E01, 03, 08, 09, 12, 18, 20, 23, 28, 30, 33, 38, 43, 45, 50, 57, 60`) built from PDF page images with `docs/verification.md` corrections applied.
