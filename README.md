# فيزياء الباك — Interactive Bac Physics

> **بعد الفصل، يقرأ الطالب سؤال امتحان لم يره من قبل، يتعرّف على نوعه، وكتب الجواب المتوقّع دون مساعدة.**

An Arabic-first, RTL-native learning site for the Algerian Baccalaureate physics exam — built so a student
studying alone on a phone can learn a chapter, then solve its exam questions without a teacher.

**Stack:** Astro 7 · React 19 · TypeScript 6 · Tailwind 4 · shadcn/ui · KaTeX · Vitest · Playwright · Bun 1.5 (fmt/lint/check)

---

## Why it's built this way

Three decisions shape everything else:

| | |
|---|---|
| **One source of truth** | Every number on screen — formula, substitution, final value — is produced by `src/engine`. Content and components never hard-code a computed result, and answers are never copied from the source PDFs. The engine is pure TypeScript: no React, no DOM, so it can be tested directly. |
| **RTL by default** | The page is Arabic (`<html lang="ar" dir="rtl">`). Math is *not*: KaTeX renders left-to-right inside an RTL document, guarded by CSS isolation and a screenshot test, because `v = 5 m/s` otherwise renders as `m/s 5 = v`. |
| **Patterns, not pages** | A chapter is organised around **question patterns** (أنماط الأسئلة). Lessons exist to serve them — the exam never announces which pattern a question belongs to. |

---

## The learning loop

Each pattern walks the student through eight steps:

```
توقّع  Predict   commit to an answer before anything moves
جرّب   Explore   the lab runs; change values and watch the prediction hold or fail
القاعدة Name     one sentence + one formula, attached to what was just seen
النمط  Recognise how the exam words this question
معاً   Guided    a worked solution, one step per click, the scene updating with each step
أنت    Faded     steps blank out from the last one backwards until the student does all of them
امتحان Exam      a new variant, exam layout, hints locked until submitted
تذكّر  Review    the pattern returns after a delay, mixed with others
```

Every pattern ends with a **recipe card** (بطاقة الخطوات): the merged steps in a short copyable block.

---

## Architecture

```
src/
├── engine/            # pure TypeScript — physics, math, no React, no DOM
│   ├── units/         # dimensional algebra, Western digits, decimal comma
│   ├── expr/          # formula tree: evaluate, toTex, dim, equivalence
│   ├── physics/       # models (vertical motion: drag, buoyancy, RK4)
│   ├── measure/       # graph series and exam-scale band checks
│   ├── patterns/      # pattern definitions + 4-level hint ladders + recipes
│   ├── generate/      # deterministic seeded variant generator
│   ├── checker/       # choice, multi-select, signs, number, number-pair
│   ├── diagnose/      # mistake rules: name what the student got wrong
│   └── mastery/       # new → seen → guided → solo → mastered, spaced review
├── content/           # YAML chapter + exam definitions (schemas in src/schemas)
├── components/
│   ├── primitives/    # Formula, FallStage, ExamPlot
│   ├── pattern/       # HintLadder, RecipeCard, PatternPlayer
│   ├── labs/          # E10Workbench
│   └── ui/            # shadcn/ui
├── stores/            # nanostores + persistent (hydration-safe)
├── pages/             # Astro routes
└── styles/            # global.css: RTL math isolation, physics vector tokens
```

State is shared between React islands with **nanostores**, never context — each island is its own React root.
Labs hydrate with `client:visible`.

### Routes

| Route | Page |
|---|---|
| `/` | Landing: chapter cards, continue-where-you-stopped, one live mini-lab |
| `/mechanics/` | Chapter map with live mastery cards per pattern |
| `/mechanics/exams/E10` | Original exam exercise, rebuilt, with "new numbers" |
| `/rtl-check` | Permanent visual-regression fixture for RTL math |

---

## Getting started

Requires **Node ≥ 22.23.4** and **Bun ≥ 1.5.0** (the lockfile is `bun.lock`; formatting, linting and type
checking are Bun built-ins configured in `bunfig.toml` — no Prettier or ESLint).

```bash
bun install
bun run dev        # http://localhost:4321
```

### Scripts

| Command | What it does |
|---|---|
| `bun run dev` | Start the dev server |
| `bun run build` | Build for production |
| `bun run preview` | Preview the production build |
| `bun run lint` | `bun lint` (built-in) |
| `bun run format` | `bun fmt` (built-in; TS/TSX only — `.astro` files are hand-formatted) |
| `bun run typecheck` | `bun check` + `astro check` (bun check does not cover `.astro` files) |
| `bun run test` | Vitest unit tests |
| `bun run test:e2e` | Playwright end-to-end tests |

Full verification before a phase is done:

```bash
bun run lint && bun run typecheck && bun run test && bun run build && bun run test:e2e
```

---

## Working on this repo

Read `AGENTS.md` first — it holds the non-negotiable rules. The short version:

1. **Never put Arabic inside a KaTeX formula** (including `\text{}`). Label it in HTML beside the formula.
2. **Never copy an answer from the source PDFs** in `docs/sources/` — their keys contain errors. Check
   `docs/verification.md` instead. Open PDF pages as images, never as extracted text.
3. **Vector expressions do not change with the direction of motion**; only projections take signs. Say
   "محصلة القوى", not "قوة", when stating Newton's first law.
4. UI copy is modern standard Arabic, exam vocabulary, Western digits. A text block is at most two
   sentences, about 25 words, conclusion first.
5. Code, comments and commits are English.

### Documentation

| File | Contents |
|---|---|
| `docs/PLAN.md` | Architecture, engine, component library, build phases |
| `docs/CHAPTER-mechanics.md` | Modules, labs, question patterns |
| `docs/verification.md` | Independent expected values and known source errors |
| `docs/walkthroughs/` | What each phase built, gotchas, verification commands |
| `docs/data/exercise-index.csv` | The 60 source exam exercises with pattern tags |
| `docs/rtl-math-bug.png` | The RTL math rendering bug the CSS guard prevents |

---

## Testing

- **Unit** (`tests/unit/`): dimension algebra, formula equivalence, the vertical-motion model, seeded
  generator determinism across 1,000 seeds, mistake diagnosis, chapter schema.
- **E2E** (`tests/e2e/`): the full learning flow at 360 px and 1280 px — step navigation, sticky stage,
  hint locking, ghost curve, `#seed=` URLs, axe accessibility, progress persistence across reload.
- **Visual**: `/rtl-check` + `tests/e2e/rtl-math.spec.ts` screenshot guard the LTR math rule.

---

## Status

Phase 1 shipped: the tracer bullet — engine, patterns F2 and F9, the E10 workbench, and the chapter map.
See `docs/walkthroughs/phase-1.md` for what's next.
