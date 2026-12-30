# Satellites Stage 2 Walkthrough (`docs/walkthroughs/satellites-stage-2.md`)

Scope: **Stage 2** of «حركة الكواكب والأقمار» — pure TypeScript orbital engine, deep-space slingshot `OrbitLabScene`, free lab `/mechanics/labs/orbits/` (`عالمي`), «علّمه» teach-back component, Lesson 1 complete (`orbit-cannon`, 9 screens), and 3rd tab on `/mechanics/`.

## What Was Built
1. **Units & Pure Engine**
   - `src/engine/units/index.ts`: added `DIM_ENERGY`, `DIM_GRAV_CONST`, `DIM_KEPLER_RATIO`.
   - `src/engine/physics/orbits.ts`: `BODIES` (`earth`, `sun`, `mars`, `jupiter`, `saturn`), `CircularOrbit`, `EllipticOrbit` (Newton-Raphson Kepler solver, `sweptArea` law integration, outcome classification `impact | circle | ellipse | escape`), and `integrateRK4` for sub-orbital impact & escape trajectories.
   - `src/engine/missions/orbits.ts`: 5 engine-checked missions (`circular-800km`, `double-period`, `geo-algiers`, `weigh-unknown-planet`, `periapsis-double-apoapsis`), each guaranteed to fail from its `initial` state.
   - `src/engine/teach/orbits.ts`: 5 engine-checked «علّمه» misconception challenges (spot error → prove in scene → order sentence tiles).
2. **Progress Store**
   - `src/stores/progress.ts`: backward-compatible `completedMissions` and `completedTeach` arrays + `markMissionCompleted` / `markTeachCompleted`.
3. **Deep-Space Slingshot Scene & Free Lab**
   - `src/components/lesson/OrbitFigures.tsx`: `ProceduralEarthSvg` (ocean gradient, day/night terminator, atmosphere glow, simplified Africa/Mediterranean with Algeria highlighted) and `OrbitCannonPreviewSvg` (Newton's cannon computed directly from `EllipticOrbit` & RK4).
   - `src/components/labs/OrbitLabScene.tsx`: SVG + 1 HTML5 `<canvas>` for quiet stars, orbital trail, and equal-time strobe dots; pointer-capture tangential velocity drag + keyboard arrow support; dynamic `1/r²` gravity vector; time speed selector (`0.5×`, `1×`, `3×`, `6×`); stays dark (`#060B18`) in both light and dark themes; explicit `"الأيقونة مكبّرة"` / `"ليس بالمقياس"` labels.
   - `src/components/labs/OrbitLabWorkbench.tsx` & `src/pages/mechanics/labs/orbits.astro`: free lab `عالمي` with missions `1`–`5`.
4. **Lesson Schema, Teach-Back, Lesson 1, Path Integration**
   - `src/lib/lessons.ts`: strict `topic: "orbits"` + `ORBIT_FIGURES` isolation, `"mission"` and `"teach"` screen types, required `exploreGoal` / `orbitMissionId` / `teachId`.
   - `src/components/lesson/TeachBackCard.tsx`: 3-step engine-checked «علّمه» card (`1. الخطأ` → `2. الإثبات` → `3. التفسير`).
   - `src/components/lesson/LessonPlayer.tsx`: integrates `OrbitLabScene`, `OrbitCannonPreviewSvg`, `TeachBackCard`, and embedded mission/teach screens.
   - `src/content/chapters/mechanics/lessons/lesson-orbit-1.yaml`: complete 9-screen Lesson 1 (`orbit-cannon`).
   - `src/lib/mechanics-path.ts` & `src/components/mechanics/ChapterPath.tsx`: 3rd tab `الكواكب والأقمار` (heading `حركة الكواكب والأقمار`), `عالمي` lab button, and safe non-link `قريباً` cards for Stage 3/4 items.

## Visual Bugs Caught & Fixed
- **SVG RTL `textAnchor` clipping:** Arabic `<text direction="rtl">` with `textAnchor="end"` clipped `"الأيقونة مكبّرة"` off the right edge inside `svg.stage`. Switched to `textAnchor="start"` (RTL right edge) in both `OrbitLabScene.tsx` and `OrbitFigures.tsx`.
- **Legend dot overlap:** Replaced loose legend labels in `OrbitCannonPreviewSvg` with a centered pill (`textAnchor="middle"`) so dashed orbit paths never cross through text.
- **«علّمه» mobile crowding:** On `TeachBackCard`, showed the interactive `OrbitLabScene` specifically during step 2 (`الإثبات`) so step 1 and step 3 fit cleanly without scrolling at `360×800`, and shortened the step pills to `1. الخطأ`, `2. الإثبات`, `3. التفسير`.

## Verification Results
- `bun run lint` — **0 errors, 0 warnings**
- `bun run typecheck` (`astro check`) — **0 errors, 0 warnings, 0 hints** (128 files)
- `bun run test` (`vitest run`) — **12 test files, 78/78 passed**
- `bun run build` — **39 static pages built** (including `/mechanics/labs/orbits/` and `/mechanics/lessons/orbit-cannon/`)
- `bunx playwright test tests/e2e/satellites-stage-2.spec.ts tests/e2e/rtl-math.spec.ts --project=mobile-360` — **7/7 passed** (zero page scroll across all 5 viewports: `360×640`, `390×844`, `768×1024`, `1366×650`, `1920×920`; screenshots saved in `docs/walkthroughs/satellites-stage-2/`)

## Deferred to Stage 3 & Stage 4
- **Stage 3:** Lessons 2–8 (`universal-gravitation`, `centripetal-acceleration`, `orbital-speed`, `kepler-third-law`, `reference-frames`, `geostationary`, `kepler-first-second`), their 7 remaining SVG figures, dimensional analysis practice in L2 & L5, and wiring the remaining 4 «علّمه» items & missions into those lessons.
- **Stage 4:** All 17 satellite exam exercises (E01, 03, 08, 09, 12, 18, 20, 23, 28, 30, 33, 38, 43, 45, 50, 57, 60) built from PDF page images with `docs/verification.md` corrections applied.
