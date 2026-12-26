# Phase 1 Walkthrough: Tracer Bullet (E10, Patterns F2 & F9)

**Status:** Complete

## What was built
### Pure TypeScript Engine (`src/engine/`, zero React/DOM)
- `src/engine/units/index.ts` — `Dim`, `Quantity`, dimension algebra (`dimMul`, `dimDiv`, `dimPow`, `dimEq`, `dimToTex`), `formatNumber()` (Western digits, decimal comma `,`, `a × 10ⁿ`), `formatPlainNumber()`, `parseNumber()`.
- `src/engine/expr/index.ts` — Formula tree (`num, sym, add, sub, mul, div, pow, sqrt, root3, sin, cos, neg`) with `evaluate()`, `toTex()`, `toTexWith()`, `dim()`, `def()`, and `areExprsEquivalent()`.
- `src/engine/physics/vertical-motion.ts` — `VerticalMotion` model supporting `none | linear | quadratic` drag, buoyancy `on | off`, closed form for linear drag, RK4 with `v|v|` for `kv²`, `forces(t)`, and `events()`.
- `src/engine/measure/graph.ts` — `aOfVSeries()`, `vOfTSeries()`, `ExamGraphScale`, and `isWithinBand()`.
- `src/engine/diagnose/index.ts` — `MistakeRule`, `diagnoseValue()`, and `E10_MISTAKE_RULES` (`lost-sign-of-a`, `did-not-divide-by-m`, `swapped-intercept-and-slope`, `read-grid-squares-not-units`, `forgot-buoyancy`).
- `src/engine/generate/e10.ts` — Deterministic seeded PRNG + `generateE10(seed)` (`seed = 0` is canonical Bac 2009 SE E10: `m = 100`, `k = 80`, `g = 10`).
- `src/engine/checker/index.ts` — Checkers for `choice`, `multi-select`, `signs`, `number`, and `number-pair`.
- `src/engine/patterns/types.ts`, `f2.ts`, `f9.ts` — Pattern definitions with 4-level hint ladders, `recipeAr`, and scene highlights.
- `src/engine/mastery/index.ts` — `new → seen → guided → solo → mastered`, consecutive unhinted count, review intervals (`1, 3, 7, 16`), `exportProgress()` / `importProgress()`.

### State & UI
- `src/stores/progress.ts` — `@nanostores/persistent` store inside `try/catch` with hydration-safe `useProgress()` hook (`useSyncExternalStore`).
- `src/components/primitives/Formula.tsx` — KaTeX LTR renderer (`display` and inline).
- `src/components/primitives/FallStage.tsx` — Persistent SVG `stage` with downward `Oz` axis, live force arrows (`P`, `f`), and step highlights.
- `src/components/primitives/ExamPlot.tsx` — Forced-light millimetre-paper SVG `plot` (`d3-scale`), ghost comparison curve, and interactive tap point reader.
- `src/components/pattern/HintLadder.tsx` — 4-level progressive hint ladder.
- `src/components/pattern/RecipeCard.tsx` — Copyable merged steps card.
- `src/components/pattern/PatternPlayer.tsx` — Runs any pattern in `watch`, `faded`, or `solve` mode with **Previous (`الخطوة السابقة`) / Next (`الخطوة التالية`)** navigation, cumulative completed-step board, `aria-live` feedback, and mistake diagnosis.
- `src/components/labs/E10Workbench.tsx` — Interactive workbench (`F2`/`F9` switch, modes, `#seed=` URL hash, `"أعطني أرقاماً جديدة"`, inline `k` scrubber with ghost curve, and sticky desktop plot/stage column `lg:sticky lg:top-20`).
- `src/components/mechanics/PatternMasteryGrid.tsx` — Live mastery cards on `/mechanics/`.

### Routes & Content
- `src/content/chapters/mechanics/exams/E10.yaml`
- `src/content/chapters/mechanics/chapter.yaml` (`readyHref: /mechanics/`)
- `src/pages/mechanics/index.astro`
- `src/pages/mechanics/exams/E10.astro`

## Key lessons for future agents
- **Avoid React hydration mismatch (#418):** Never read `persistentAtom` directly via `useStore` during SSR if `localStorage` may differ on client; wrap it in `useSyncExternalStore` with a fixed server snapshot (`useProgress()`).
- **Avoid LaTeX double-escaping in JSX:** Write `<Formula tex={"f = k\\,v"} />`, not `tex="f = k\\,v"`.
- **RTL units in plain HTML:** Wrap inline Latin units (e.g. `80 kg/s`, `5 m/s`) in `<span dir="ltr" className="inline-block">...</span>` so RTL bidi does not reorder them.
- **Sticky stage/plot column:** Keep the visual column `lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:self-start lg:overflow-y-auto` so it clears the sticky header while steps scroll.
- **Previous button:** Always keep `الخطوة السابقة` available in `PatternPlayer` (disabled on step 1) and `العودة إلى الخطوة الأخيرة` on the finished view.

## Verification
- `tests/unit/units-and-expr.test.ts` (6 tests)
- `tests/unit/vertical-motion.test.ts` (5 tests)
- `tests/unit/diagnose-and-generate.test.ts` (7 tests, including 1,000 seeds)
- `tests/unit/chapters-schema.test.ts` (4 tests)
- `tests/e2e/e10-tracer.spec.ts` (full flow at `360px` and `1280px`, sticky check, Previous/Next check, diagnosis, ghost curve, `#seed=`, axe, reload persistence)
- Last verified: `bun run lint && bun run typecheck && bun run test && bun run build && bun run test:e2e` — all passing (22 unit, 10 e2e).

## Deferred to Phase 2
- E10 remaining sub-questions (`S2` dimensional analysis of `k/m`, `F6` compute `k`, `F8` qualitative `v(t)` sketch).
- Remaining 11 vertical fall exercises and labs `L7–L10`.
