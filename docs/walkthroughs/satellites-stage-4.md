# Satellites Stage 4 Walkthrough (`docs/walkthroughs/satellites-stage-4.md`)

Scope: **Stage 4** of «حركة الكواكب والأقمار» — all **17 satellite Bac exam exercises** (`E01, E03, E08, E09, E12, E18, E20, E23, E28, E30, E33, E38, E43, E45, E50, E57, E60`), read from `docs/data/mechanic/bac-exams.pdf` page images, styled on forced-light exam paper (`var(--exam-paper)`), with multi-mode inputs and all `docs/verification.md` corrections applied.

## What Was Built
1. **Shared Orbital Unit Options (`src/components/inputs/keypad-config.ts`)**
   - Added fixed, answer-independent unit sets: `ORBIT_PERIOD_UNITS`, `ORBIT_SPEED_UNITS`, `ORBIT_MASS_UNITS`, `ORBIT_KEPLER_UNITS`, `ORBIT_LENGTH_UNITS`.
2. **Forced-Light Exam Figures (`src/components/exam/OrbitExamFigures.tsx`)**
   - `OrbitExamDiagram` supporting `"circular"`, `"ellipse"`, and `"multi-moon"` schematics on `var(--exam-paper)` (stays light in both light and dark modes per `satellites-brief.md` §2.2).
3. **All 17 Exam Specs (`src/lib/orbit-exams.ts`)**
   - Every numeric `expected` value is derived directly from `CircularOrbit` / `EllipticOrbit` in `src/engine/physics/orbits.ts` (zero hand-typed PDF answer keys, zero internal codes in student-visible text).
   - Applied all `docs/verification.md` rules:
     - **E08** (`galileo-navigation-satellite`): dropped invalid `mgh` energy question.
     - **E09** (`geostationary-earth-satellite`): `F ≈ 446.6 N` (not `646 N`) and explicit rejection of centrifugal force.
     - **E28** (`three-geostationary-conditions`): multi-select requiring **all three** geostationary conditions.
     - **E45** (`jupiter-orbit-typo-check`): note explaining the source typo (`314 j 11 h`) and computing `r ≈ 7.78×10¹¹ m` from **11 y 314 d**.
     - **E57** (`alcomsat-ellipse-vs-circle`): highlights the circular-formula pitfall (`7.77` / `2.87 km/s`) vs exact ellipse speeds (`10.30` / `1.41 km/s`).
     - **E60** (`alcomsat-v2-inverse-r`): `GraphReader` for `v² = f(1/r)` with slope `GM = 4.0×10¹⁴ m³/s²`.
4. **Multi-Mode Exam Runner (`src/components/exam/OrbitExamRunner.tsx`)**
   - Calm `FocusScreenShell variant="exam"` supporting `numeric` (`MathKeypad` + `GraphReader`), `choice` (radio), `multi` (select-all conditions), and `order` (tap-to-order derivation/statement tiles).
5. **Routes & `/mechanics/` Path Integration**
   - `src/pages/mechanics/exams/[slug].astro`: added `kind: "orbits"` generating all 17 static exam pages.
   - `src/lib/mechanics-path.ts`: replaced `ex-orbits-soon` with flagship node **E09** (`geostationary-earth-satellite`).
   - `src/components/mechanics/ChapterPath.tsx`: displays the remaining 16 exercises under `"تمارين تطبيقية إضافية"` (zero `قريباً` items remain in `الكواكب والأقمار`).

## Visual Bugs Caught & Fixed
- **`OrbitExamDiagram` (circular):** RTL `satLabel` (`"قمر صناعي"`) extended left into the `r = R + h` / `h = 35800 km` label. Switched `satLabel` to `textAnchor="end"` on the right edge of the satellite and lowered the radius label slightly.
- **`OrbitExamDiagram` (ellipse):** Moved `"الحضيض"` and `"الأوج"` outward so they never touch the green/orange velocity arrows.

## Verification Results
- `bun run lint` — **0 errors, 0 warnings** (128 files)
- `bun run typecheck` (`bun check` + `astro check`) — **0 errors, 0 warnings, 0 hints** (133 files)
- `bun run test` (`vitest run`) — **13 test files, 81/81 passed** (includes `tests/unit/orbit-exams.test.ts`)
- `bun run build` — **63 static pages built**
- `bunx playwright test tests/e2e/satellites-stage-4.spec.ts tests/e2e/rtl-math.spec.ts --project=mobile-360` — **6/6 passed** (all 17 exercises checked across all 5 viewports: `360×640`, `390×844`, `768×1024`, `1366×650`, `1920×920`; screenshots saved in `docs/walkthroughs/satellites-stage-4/`)
