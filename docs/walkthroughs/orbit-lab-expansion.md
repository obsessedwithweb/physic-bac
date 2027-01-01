# Orbit Lab Expansion Walkthrough (`docs/walkthroughs/orbit-lab-expansion.md`)

Scope: Full implementation of `docs/ORBIT_LAB_IMPLEMENTATION_PLAN.md` (Phases 0 through 8) evolving `/mechanics/labs/orbits/` (`عالمي`) into a scientific, engine-driven orbital mechanics workbench while preserving the existing deep-space identity, Arabic-first RTL layout, 8 orbit lessons, and 17 orbit exam exercises.

## Phases Completed

- **Phase 0 — Baseline & Defect Reproduction:** Verified baseline lint, typecheck, unit tests (`81/81`), build (`63` pages), and `satellites-stage-2.spec.ts` (`3/3`). Confirmed all 5 specification defects (plus a bonus `placeholder="3.2e24"` answer leak in both `OrbitLabWorkbench.tsx` and `LessonPlayer.tsx`) and captured them in `tests/unit/orbits-defects.test.ts` (5/5 RED before fixes, 5/5 GREEN after).
- **Phase 1 — Mission Correctness, Persistence & Prediction Loop:** Body-aware altitude/speed ranges and numeric inputs alongside sliders (Earth reaches `42,000 km`, including geostationary `~35,784 km`), `useLessonProgress()` completion restoration across reload, `OrbitPredictionPanel` comparing student prediction against actual engine outcome (invalidated by physics fingerprint on parameter edits), reason-first `mission.diagnose()` hints, and removal of all answer leaks.
- **Phase 2 — Camera & Viewport Navigation:** Pure `OrbitCamera.ts` math (`worldToScreen`, `screenToWorld`, `zoomAtPointer`, `panBy`, `fitBounds`, `clampCamera`), `useOrbitCamera.ts` explicit pointer state machine (`idle | pan | launch-vector | pinch | timeline-seek`), zoom buttons (`+`/`-`/`1×`/`2×`), pointer-anchored wheel zoom, two-finger touch pinch, pan mode, fit-to-orbit, and reset camera. Stars stay screen-fixed; camera never alters physics state.
- **Phase 3 — Scientific Vectors & Telemetry:** Independent layer toggles (`OrbitLayerControls`), distinct `r`, `v`, `v_r`, `v_t`, `g`/`a_n`, and mass-dependent `F_g` arrows, reference circle, equal-time swept area sectors, periapsis/apoapsis markers (hidden on near-circular orbits), and collapsible `OrbitTelemetry` with live values and expanded diagnostics (`غير معرّف` for undefined quantities).
- **Phase 4 — Deterministic Timeline & Playback:** `OrbitTimeline` with play/pause/reset, prev/next step controls (`Δt`), speed multipliers (`0.25×`–`10×`), seekable scrubber with engine-derived event markers, single RAF loop stopping on `document.visibilityState !== "visible"` and offscreen (`IntersectionObserver`), and reduced-motion static/step-through guidance (no silent `0.5×` speed hack).
- **Phase 5 — Earth Rotation, Reference Frames & Ground Track:** Pure `src/engine/physics/ground-track.ts` synchronized to the simulation clock (`lon = wrapPi(atan2(X, Y) - ω_Earth · t)`), `OrbitGroundTrack` equirectangular map with Algeria (`36°`) marker and live 3-condition checklist (`مستوى الاستواء`, `نفس جهة الأرض`, `دائري و T ≈ T_sid`). Mission 3 (`geo-algiers`) opens in `earth-fixed` mode so students immediately observe drift over Algiers and lock the orbit only when all three conditions hold.
- **Phase 6 — General Launch Direction & Central Bodies:** Generalized `solveOrbitFromState` (eccentricity vector, signed angular momentum for prograde/retrograde, arbitrary radial/tangential launch angle `β`, exact Kepler solver for bound orbits, adaptive bounded RK4 with linear impact interpolation for impact/radial/parabolic/hyperbolic paths, honest body-intersecting ellipse collision classification). Added procedural `OrbitBodyVisual` for `earth`, `mars`, `jupiter`, `saturn`, and `sun` with honest scale badges (`الأيقونة مكبّرة`, `رسم تخطيطي`, `ليس بالمقياس`).
- **Phase 7 — Unknown-Planet Kepler Experiment & Run Comparisons:** Pure `src/engine/measure/orbit-graphs.ts` generating `(r³, T²)` measurements from `UNKNOWN_PLANET_MASS_KG` without exposing it. `OrbitKeplerExperiment` renders a forced-light millimetre-paper plot (`--exam-paper`), interactive 2-point (+ optional 3rd check moon) slope triangle, and `M = 4π²/(G·a)` calculator helper. `OrbitComparisonPanel` saves up to 5 runs regenerated from engine configs with ghost-path overlays and compact card rows.
- **Phase 8 — Visual, Accessibility & Regression Pass:** Fixed duplicate responsive DOM IDs (single desktop/mobile branch via `matchMedia`), axe `aria-required-children` (moved path link outside `tablist`), axe `nested-interactive` (changed stage SVG `role="img"` to `role="group"`), ground-track pill overlaps, Kepler RTL bidi formula & placeholder ordering, `v_r` floating-point noise clamping, and `360×640` mobile camera toolbar flex-shrink clipping.

## Key Files Created & Modified

- **Engine (pure TS, no React/DOM):**
  - `src/engine/physics/orbits.ts` (extended with `solveOrbitFromState`, `launchStateFromPolar`, `computeDiagnostics`, `getBodyLaunchBounds`, `getSpeedSliderRange`, `describeOrbitOutcomeAr`)
  - `src/engine/physics/ground-track.ts` (new)
  - `src/engine/measure/orbit-graphs.ts` (new)
  - `src/engine/missions/orbits.ts` (updated with physical checks, `diagnose()`, `UNKNOWN_PLANET_DATASET`)
- **UI components:**
  - `src/components/labs/OrbitLabScene.tsx` (refactored composition root)
  - `src/components/labs/OrbitLabWorkbench.tsx` (persistent progress, free exploration tab, Kepler experiment handoff)
  - `src/components/labs/orbits/`: `OrbitCamera.ts`, `useOrbitCamera.ts`, `orbit-lab-types.ts`, `OrbitBodyVisual.tsx`, `OrbitGroundTrack.tsx`, `OrbitKeplerExperiment.tsx`, `OrbitLaunchControls.tsx`, `OrbitLayerControls.tsx`, `OrbitPredictionPanel.tsx`, `OrbitTelemetry.tsx`, `OrbitTimeline.tsx`, `OrbitComparisonPanel.tsx`
  - `src/components/lesson/LessonPlayer.tsx` (removed `placeholder="3.2e24"` answer leak)
- **Tests:**
  - `tests/unit/orbits-defects.test.ts` (5/5 RED → GREEN)
  - `tests/unit/orbits-expansion.test.ts` (19 tests)
  - `tests/e2e/orbit-lab-expansion.spec.ts` (4 comprehensive E2E tests including 5-viewport scroll, camera independence, Mission 3 ground track + persistence, Mission 4 Kepler graph, reduced motion, and axe audit)
- **Docs:**
  - `docs/satellites-brief.md` (added expanded free-lab summary)

## Verification Results

Commands executed after the final edit:

- `bun run lint` — **0 problems in 145 files**
- `bun run typecheck` (`bun check` + `astro check`) — **0 errors, 0 warnings, 0 hints across 150 files**
- `bun run test` (`vitest run`) — **15 test files, 105/105 passed**
- `bun run build` — **63 static pages built** (`offline bundle: copied 2 file(s) into dist/`)
- `bunx playwright test tests/e2e/orbit-lab-expansion.spec.ts --project=mobile-360` — **4/4 passed**
- Previous full regression batch (before the final CSS `shrink-0` tweak): `orbit-lab-expansion.spec.ts`, `satellites-stage-2.spec.ts`, `satellites-stage-3.spec.ts`, `satellites-stage-4.spec.ts`, `rtl-math.spec.ts` — **16/16 passed** across all 5 viewports (`360×640`, `390×844`, `768×1024`, `1366×650`, `1920×920`)

## Screenshots Captured & Visually Reviewed

Saved in `docs/walkthroughs/orbit-lab-expansion/`:
- `free-desktop-default-1366x650.png`
- `free-desktop-zoomed-2x.png`
- `free-desktop-vectors-telemetry.png`
- `free-desktop-mars.png`
- `free-desktop-ellipse-swept.png`
- `mission-3-algiers-drift-1366x650.png`
- `mission-3-geo-fixed-1366x650.png`
- `mission-4-kepler-1366x650.png`
- `free-mobile-360x640.png`
- `free-mobile-telemetry-390x844.png`
- `mission-3-mobile-390x844.png`
- `mission-4-mobile-390x844.png`

## Deferred Items & Limitations

- Inline Mission 4 inside Lesson 5 (`LessonPlayer.tsx`) still uses the compact inline mass input (now with answer leak removed) rather than embedding the full `OrbitKeplerExperiment` graph, to keep Lesson 5's `360×640` layout comfortably scroll-free; the full graph experiment lives in `/mechanics/labs/orbits/` Mission 4.
- `OrbitGroundTrack` uses an equirectangular 2D projection (`إسقاط تخطيطي`) without continental polygons; future polish can add simplified continent outlines if desired.
- Hardware mid-range Android frame profiling and physical multi-touch pinch feel-checking were verified via Playwright/headless Chromium emulation rather than a physical phone.
- `color-contrast` axe rule was excluded in the automated Playwright check while badges were reviewed visually on the dark space stage.
- Note: Running `satellites-stage-2/3/4.spec.ts` updated a few existing baseline screenshot PNGs inside `docs/walkthroughs/satellites-stage-*/`; no unrelated source files were touched and nothing was committed.
