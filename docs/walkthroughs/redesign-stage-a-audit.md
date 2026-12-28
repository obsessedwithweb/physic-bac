# Redesign Stage A Audit & Design Exploration

**Status:** Complete — waiting for user approval before Stage B.

## 1. Current Production Audit at 390 × 844

Screenshots were captured on the built site with Playwright at `390 × 844` (`docs/walkthroughs/stage-a-audit/`):

| Route | Screenshot | Findings |
|---|---|---|
| `/` | [`current-home-390.png`](./stage-a-audit/current-home-390.png) | Advertises `6 دروس · 30 نمط سؤال · 60 تمرين`, while `/mechanics/` has **0 lessons** and **1 exercise**. Footer exposes internal build label `المرحلة 1`. (`فحص العرض` / `/rtl-check/` link was already removed from header `<nav>` in Stage A.) |
| `/mechanics/` | [`current-mechanics-390.png`](./stage-a-audit/current-mechanics-390.png) | Heading says `الأنماط المتاحة الآن (المرحلة 1)`. Exposes internal codes `F2`, `F9`, `E10`. Three separate buttons (`افتح تمرين E10` ×2, `ابدأ تمرين E10` ×1) all open the exact same exercise. Card body uses raw plain-text math (`a = f(v)`, `v_ℓ`, `A = -k/m`) instead of isolated KaTeX. Footer shows `المرحلة 1`. |
| `/mechanics/exams/E10/` (first fold) | [`current-e10-fold-390.png`](./stage-a-audit/current-e10-fold-390.png) | Entire first fold is consumed by `F2`/`F9` buttons, `شاهد`/`موجّه`/`حلّ بنفسك` mode tabs, `أعطني أرقاماً جديدة`, and the problem statement. Simulation, graph, and step 1 card are pushed below the fold. Internal codes `E10`, `F2`, `F9` appear in titles, badges, and buttons. Pattern buttons align flush left inside the RTL card. |
| `/mechanics/exams/E10/` (full page) | [`current-e10-390.png`](./stage-a-audit/current-e10-390.png) | **Missing question:** the given card states the parachutist setup, never asking the actual exam question before step 1. Step 1 card (`1. تحديد الجملة المدروسة`) sits below two tall figures, roughly two screens down. Plot caption has bidi unit reversal (`عمودي 2 m/s²` renders as `m/s² 2`). Footer shows `المرحلة 1`. |

Additional brief issue confirmed by code/UX: on step 1, `شاهد` and `موجّه` present nearly identical content because the pattern tabs expose modes before the student has learned the concept.

## 2. Stage A Deliverables Completed

### Housekeeping (approved items)
- Committed `.agents/skills/math-teacher/` + `skills-lock.json` separately (`ba7d2af`).
- Committed `docs/redesign-brief.md` separately (`fc6d289`).
- Fixed `docs/sources/` → `docs/data/mechanic/` in `AGENTS.md`.
- Updated `docs/PLAN.md` (sections 1, 2, 8.4, 11) to reflect lessons-first ordering, short celebrations on mastery, 390×844 rules, zero internal codes, and Stage A/B/C milestones.
- Removed the `/rtl-check/` link from `<header><nav>` in `src/layouts/main.astro` (route preserved for automated tests).

### Standalone `/design/` Exploration Route
- `src/pages/design/index.astro` (`noindex`, no site header/footer, favicon linked).
- `src/components/design/DesignMascot.tsx` — two original geometric SVG physics companions (**نقطة** and **شعاع**; moods: `curious`, `think`, `happy`).
- `src/components/design/DesignScreens.tsx` — static 390 × 844 preview shell with style switcher, screen switcher, live `Formula` LTR math, `d3-scale` plots reusing `src/engine/`, and fixed bottom primary CTA.
- `tests/e2e/design-stage-a.spec.ts` — enforces zero overflow, zero internal codes (`F2`, `F9`, `E10`, etc.) or `"المرحلة"`, LTR-isolated KaTeX, zero console/page/HTTP>=400 errors, and verifies that on `predict`, `explore`, and `exercise` the **question, figure, choices/input, and primary CTA** all fit inside `390 × 844` simultaneously.

### Visual Polish Pass (after first screenshot inspection)
- Added `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />` to `/design/` (eliminated the `/favicon.ico` 404).
- Added a paper-color stroke halo around vector label `f` in `ParachutistCompact` so it remains crisp over the parachute cord.
- Replaced ASCII `v_l = 12,5` in `ExploreVPlot` with proper SVG subscript `vℓ = 12,5`.
- Fixed path progress badge from hardcoded `0 / 6` to `0 / {PATH_ITEMS.length}` (`0 / 8`), matching all 8 nodes in both styles.
- Changed content spacing on `predict`, `explore`, and `exercise` to `justify-evenly` with slightly taller figure frames (`216px` / `244px`) to eliminate empty vertical gaps.
- Added `dir="ltr"` to the `exercise` answer input row so it reads `vℓ = [0,0] m/s` left-to-right like KaTeX and the bac exam sheet.

## 3. Visual Style Comparison

| Dimension | **«تفاعلي بارز» (`tactile`)** | **«مرسم واضح» (`studio`)** |
|---|---|---|
| Mascot | **نقطة** — indigo orbital sphere with amber satellite dot | **شعاع** — ink-dark geometric badge with amber visor & vector crown |
| Surface & Chrome | Soft cool canvas `#F4F7FC`, rounded cards (`rounded-2xl`), subtle `border-indigo-100` | Crisp white canvas with subtle dot-grid drafting paper, sharp `border-2 #111827` cards |
| Primary Accent | Deep indigo `#4338CA` with pressed `border-b-4 #312E81` button feel | Ink `#111827` + amber `#F59E0B` progress highlight, pressed `shadow-[0_3px_0_#111827]` feel |
| Chapter Path Layout | Winding vertical circle trail (`ابدأ هنا` pill) | Vertical drafting timeline with numbered step cards (`خطوة 1 · درس تفاعلي`) |
| Exercise Screen | Calm light-paper `#FAFAF9`, compact indigo button | Calm light-paper `#FAFAF9`, compact ink button |
| Best Fit | Warm, inviting, tactile momentum on mobile | Crisp textbook/lab-notebook identity suited to 17–18 year olds |

### `/design/` Screenshots (390 × 844, verified after polish pass)

| Screen | تفاعلي بارز (`tactile`) | مرسم واضح (`studio`) |
|---|---|---|
| المسار (`path`) | [`design-tactile-path-390.png`](./stage-a-audit/design-tactile-path-390.png) | [`design-studio-path-390.png`](./stage-a-audit/design-studio-path-390.png) |
| توقّع (`predict`) | [`design-tactile-predict-390.png`](./stage-a-audit/design-tactile-predict-390.png) | [`design-studio-predict-390.png`](./stage-a-audit/design-studio-predict-390.png) |
| جرّب (`explore`) | [`design-tactile-explore-390.png`](./stage-a-audit/design-tactile-explore-390.png) | [`design-studio-explore-390.png`](./stage-a-audit/design-studio-explore-390.png) |
| تمرين (`exercise`) | [`design-tactile-exercise-390.png`](./stage-a-audit/design-tactile-exercise-390.png) | [`design-studio-exercise-390.png`](./stage-a-audit/design-studio-exercise-390.png) |

## 4. Verification

Ran after final Stage A edits:
```bash
bun run lint && bun run typecheck && bun run build && bunx playwright test tests/e2e/design-stage-a.spec.ts tests/e2e/rtl-math.spec.ts --project=mobile-360
```
- `eslint .`: **pass** (0 errors, 0 warnings)
- `astro check`: **pass** (78 files, 0 errors, 0 warnings, 0 hints)
- `astro build`: **pass** (5 static routes built)
- `playwright` (`design-stage-a.spec.ts` + `rtl-math.spec.ts`, `mobile-360`): **6 passed (6.6s)**, zero console/page/HTTP errors.
- Unit tests (`bun run test`, unchanged since no `src/engine/` files were modified): previously **4 files, 22 tests passed**.

Note: `src/pages/index.astro`, `src/pages/mechanics/**`, `src/engine/**`, `tests/unit/**`, and `src/styles/global.css` were **not** modified in Stage A. The footer `المرحلة 1` label, raw card math, and missing E10 question remain queued for Stage B.

## 5. Open Decisions Before Stage B

1. **Choose the visual style:** **«تفاعلي بارز» (`tactile` + نقطة)** vs **«مرسم واضح» (`studio` + شعاع)** (or a hybrid, e.g. `studio` dot-grid drafting aesthetic with `tactile` indigo accents).
2. **Path layout:** winding circle nodes (`tactile`) vs numbered vertical step cards (`studio`).
3. **Commit Stage A changes now or keep uncommitted until style approval?**
4. **Confirm Stage B scope:** Lesson player + Lesson 1 + Lesson 3 + E10 exercise in the new calm exam layout + new vertical `/mechanics/` chapter path + remove footer `المرحلة 1` + honest computed counts on `/`.
