# Plane Topic Fix & Visual Audit (`docs/walkthroughs/plane-fix-audit.md`)

Scope: **plane topic only** (`قوانين نيوتن والمستوي الأفقي والمائل`). Satellites were not started.

## Summary of Fixes
1. **Strict topic-scoped figure schema (`src/lib/lessons.ts`)**: removed `figure` default, added required `topic: "fall" | "plane"`, rejected cross-topic figures and missing figures at build time, required `exploreGoal` on every plane `explore` screen.
2. **Real plane figures (`src/components/lesson/PlaneFigures.tsx`)**: `flat-surface`, `incline-scene`, `angled-pull`, `cart-pendulum`, `two-skaters`, `energy-bars`, `plane-vt`, `chrono-dots`, and embedded `plane-lab-mission`.
3. **Engine-checked missions (`src/engine/missions/plane.ts` & `PlaneLabWorkbench.tsx`)**: all 6 missions fail from their `initial` state and pass only when `mission.check(snapshot)` confirms the physics state via `Plane.forces`.
4. **Embedded lab missions on every plane lesson recap**: compact mission layout in `LessonPlayer.tsx` hides redundant formula/completion/recipe cards when `figure: plane-lab-mission` is active so the full interactive `PlaneLabScene` fits comfortably at `360×800`.
5. **Removed `/design/` & moved active components**: moved `Mascot` to `src/components/brand/Mascot.tsx` and `PlaneLabScene` to `src/components/labs/PlaneLabScene.tsx`; deleted `src/pages/design/`, `src/components/design/`, and `tests/e2e/plane-stage-a.spec.ts`.
6. **Bugs caught & fixed during visual audit**:
   - `FlatSurfaceSvg`: shortened `P` arrow and shifted floor/caption so `P` never overlaps the bottom caption text.
   - `PlaneVTSvg`: moved `a = ... m/s²` label to the clear upper-left quadrant so it never crosses the velocity line.
   - `TwoSkatersSvg`: lowered `A`/`B` mass labels below the blue ice bar.
   - `ChronoDotsSvg`: widened `M0`/`M1` spacing for crisp legibility; fixed `LessonPlayer.tsx` mapping so `frictionN >= 8` shows uniform motion and `frictionN = 0` shows acceleration.
   - `LessonPlayer.tsx`: cleared `setState` in `useEffect` ESLint errors and narrowed `exploreControls` union.
   - `PlaneLabScene.tsx`: wrapped with `key={props.resetKey ?? "default"}` to eliminate `setState` in `useEffect`.
   - `plane-stage-c.spec.ts`: fixed mission button selector (`"6"` exact instead of `"مهمة 6"`).
   - `src/engine/missions/plane.ts`: reworded `keep-static` goal to avoid awkward RTL wrapping of `g sin α ≤ f/m`.

## Verification Commands
- `bun run lint` — **0 errors, 0 warnings**
- `bun run typecheck` (`astro check`) — **0 errors, 0 warnings, 0 hints** (117 files)
- `bun run test` (`vitest run`) — **10 test files, 56/56 tests passed** (includes `tests/unit/plane-lessons-and-missions.test.ts`)
- `bun run build` — **37 static pages built**, `/design/` removed
- `bunx playwright test tests/e2e/plane-lessons-audit.spec.ts tests/e2e/plane-stage-c.spec.ts --project=mobile-360` — **3/3 passed** (57 screenshots in `docs/walkthroughs/plane-fix-audit/`)

## Screen-by-Screen Audit Table (56 Lesson Screens + Plane Lab @ 360×800)

| Lesson | # | Figure | What the figure shows | Matches title? |
| --- | --- | --- | --- | --- |
| `inertia` | 1 | `flat-surface` | Crate on flat surface with balanced `P`, `R`, `F`, `f` and zero-net caption | Yes |
| `inertia` | 2 | `plane-vt` | `v(t)` linear plot with clear `a = 2 m/s²` label in upper-left | Yes |
| `inertia` | 3 | `flat-surface` | Crate decelerating under `f = 10 N` with slider & goal to reach `6 N` | Yes |
| `inertia` | 4 | `flat-surface` | Crate on flat surface paired with Newton's first law statement | Yes |
| `inertia` | 5 | `flat-surface` | Crate on flat surface paired with net-force condition question | Yes |
| `inertia` | 6 | `flat-surface` | Crate on flat surface paired with equilibrium worked steps | Yes |
| `inertia` | 7 | `plane-lab-mission` | Full interactive `PlaneLabScene` (`keep-static`) + live status banner | Yes |
| `galilean-frame` | 1 | `cart-pendulum` | Accelerating cart with hanging pendulum tilted backward and `a` arrow | Yes |
| `galilean-frame` | 2 | `cart-pendulum` | Accelerating cart & pendulum paired with frame prediction choices | Yes |
| `galilean-frame` | 3 | `cart-pendulum` | Cart & pendulum with `cartAccel` slider & `busView` toggle + goal | Yes |
| `galilean-frame` | 4 | `cart-pendulum` | Cart & pendulum paired with Galilean frame rule | Yes |
| `galilean-frame` | 5 | `cart-pendulum` | Cart & pendulum paired with frame-selection check question | Yes |
| `galilean-frame` | 6 | `cart-pendulum` | Cart & pendulum paired with worked frame comparison | Yes |
| `galilean-frame` | 7 | `plane-lab-mission` | Full interactive `PlaneLabScene` (`ice-frictionless`) + status banner | Yes |
| `second-law` | 1 | `flat-surface` | Crate with horizontal forces paired with cart-mass hook | Yes |
| `second-law` | 2 | `plane-vt` | `v(t)` plot paired with mass/acceleration prediction | Yes |
| `second-law` | 3 | `plane-vt` | `v(t)` plot (`a = 1,4 m/s²`) with `angleDeg` & `frictionN` sliders + goal | Yes |
| `second-law` | 4 | `flat-surface` | Crate with forces paired with `ΣF = m·a` law | Yes |
| `second-law` | 5 | `flat-surface` | Crate with forces paired with acceleration check question | Yes |
| `second-law` | 6 | `flat-surface` | Crate with forces paired with projection worked steps | Yes |
| `second-law` | 7 | `plane-lab-mission` | Full interactive `PlaneLabScene` (`wood-incline-slide`) + status banner | Yes |
| `action-reaction` | 1 | `two-skaters` | Two skaters on ice with opposite `F B/A` and `F A/B` arrows; labels clear below ice | Yes |
| `action-reaction` | 2 | `two-skaters` | Two skaters paired with cancellation prediction | Yes |
| `action-reaction` | 3 | `two-skaters` | Two skaters with `pushSkaters` toggle + goal | Yes |
| `action-reaction` | 4 | `two-skaters` | Two skaters paired with Newton's third law formula | Yes |
| `action-reaction` | 5 | `two-skaters` | Two skaters paired with Earth-pull reaction check | Yes |
| `action-reaction` | 6 | `two-skaters` | Two skaters paired with internal vs external forces worked example | Yes |
| `action-reaction` | 7 | `plane-lab-mission` | Full interactive `PlaneLabScene` (`compare-wood-rubber`) + status banner | Yes |
| `pull-force` | 1 | `angled-pull` | Crate pulled by angled force `F` (`β=30°`) with dashed components, `f`, `R`, `P` | Yes |
| `pull-force` | 2 | `angled-pull` | Angled pull crate paired with `cos`/`sin` projection prediction | Yes |
| `pull-force` | 3 | `angled-pull` | Angled pull crate with `pullAngleDeg` slider (`10°`) + goal `≥ 30°` | Yes (minor polish: `β=10°` slightly overlaps arrow at shallow angle) |
| `pull-force` | 4 | `angled-pull` | Angled pull crate paired with horizontal projection rule | Yes |
| `pull-force` | 5 | `angled-pull` | Angled pull crate paired with friction-sign check | Yes |
| `pull-force` | 6 | `angled-pull` | Angled pull crate paired with worked acceleration steps | Yes |
| `pull-force` | 7 | `plane-lab-mission` | Full interactive `PlaneLabScene` (`wood-incline-slide`) + status banner | Yes |
| `inclined-plane` | 1 | `incline-scene` | Inclined plane with crate, `R`, `f`, `P`, `Px`, `Py`, `α=30°` | Yes |
| `inclined-plane` | 2 | `incline-scene` | Inclined plane paired with doubling-mass prediction | Yes |
| `inclined-plane` | 3 | `incline-scene` | Inclined plane (`α=15°`) with `angleDeg` slider & `splitP` toggle + goal | Yes |
| `inclined-plane` | 4 | `incline-scene` | Inclined plane paired with `a = g sin α - f/m` rule | Yes |
| `inclined-plane` | 5 | `incline-scene` | Inclined plane paired with frictionless acceleration check | Yes |
| `inclined-plane` | 6 | `incline-scene` | Inclined plane paired with worked projection steps | Yes |
| `inclined-plane` | 7 | `plane-lab-mission` | Full interactive `PlaneLabScene` (`split-weight-slide`) + status banner | Yes |
| `chronophotography` | 1 | `chrono-dots` | Recorded accelerating dots `M0..M5` with widening gaps and `τ = 0,08 s` | Yes |
| `chronophotography` | 2 | `chrono-dots` | Recorded dots paired with spacing prediction | Yes |
| `chronophotography` | 3 | `chrono-dots` | Uniform dots at `f = 8 N` with slider & goal to set `0 N` (accelerating) | Yes |
| `chronophotography` | 4 | `chrono-dots` | Recorded dots paired with instantaneous velocity rule (`2τ`) | Yes |
| `chronophotography` | 5 | `chrono-dots` | Recorded dots paired with denominator check question | Yes |
| `chronophotography` | 6 | `plane-vt` | `v(t)` velocity plot paired with worked acceleration formula | Yes |
| `chronophotography` | 7 | `plane-lab-mission` | Full interactive `PlaneLabScene` (`strobe-acceleration`) + status banner | Yes |
| `energy-conservation` | 1 | `energy-bars` | Energy bars `Ec`, `Epp`, `|W(f)|` for `(جسم + أرض)` system | Yes |
| `energy-conservation` | 2 | `energy-bars` | Energy bars paired with total energy prediction | Yes |
| `energy-conservation` | 3 | `energy-bars` | Energy bars (`Ec=8 J`, `Epp=90 J`, `|W(f)|=2 J`) with `posFrac` slider & system toggle + goal | Yes |
| `energy-conservation` | 4 | `energy-bars` | Energy bars paired with energy conservation formula | Yes |
| `energy-conservation` | 5 | `energy-bars` | Energy bars paired with common double-counting mistake check | Yes |
| `energy-conservation` | 6 | `energy-bars` | Energy bars paired with stopping-distance worked example | Yes |
| `energy-conservation` | 7 | `plane-lab-mission` | Full interactive `PlaneLabScene` (`compare-wood-rubber`) + status banner | Yes |

## Minor Deferred Polish
- In `AngledPullSvg`, at very shallow angles (`β = 10°`), the orange `β=10°` label sits close to the purple `F` arrow shaft.
- In `PlaneLabWorkbench.tsx` / embedded mission banners, wrapping inline `≤ 35°` / `0 N` tokens in `<span dir="ltr">` will tighten RTL punctuation even further.
