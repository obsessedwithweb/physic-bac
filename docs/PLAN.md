# Master plan: interactive Bac physics guide

Companion files: `../AGENTS.md` (rules), `CHAPTER-mechanics.md` (content), `verification.md` (expected values).

## 0. Contents
1. Product and success test
2. The learning loop
3. Site map
4. Stack and setup
5. Architecture
6. The engine
7. Component library
8. Writing and design rules
9. Accessibility, performance, offline
10. Testing
11. Build phases
12. How to brief the agent
13. The linked skills: what to use

---

## 1. Product and success test

**User:** an Algerian final-year student studying alone, mostly on a phone.

**Promise:** after a chapter, the student can read an unseen exam question, recognise its type, and write the
expected answer without help.

**Success test (build it into the product):** a mock exam made of freshly generated variants the student has
never seen, answered with hints locked. The student passes a pattern when they solve 2 unseen variants in a row
with no hint.

**"No teacher needed" means the product does the five things a private teacher does:**

| A teacher does | The product does it with |
|---|---|
| Shows what is happening | Labs with motion, forces and live graphs |
| Says how to start this question | Pattern recognition drills and a fixed method per pattern |
| Watches you write and catches the mistake | Step checkers and mistake diagnosis (6.6) |
| Gives another one like it | Seeded variant generator (6.7) |
| Knows what you are weak at | Mastery map and spaced review (6.10) |

**Not in version 1:** accounts, a backend, video, AI chat, hearts or energy, leagues, leaderboards, shop or power-ups, daily-streak pressure, XP that rewards repeating easy items, sound.
Short celebrations are allowed when a lesson or pattern is mastered (not after every tap). Respect reduced motion.
An AI tutor can be wrong about physics with no teacher there to notice. The engine can be tested.

---

## 2. The learning loop

Every topic opens with a lesson before any exercise (see `docs/redesign-brief.md`, which wins on conflicts).

```
1. مشكلة   Hook      a real situation opens the question before any formula
2. توقّع   Predict   the student commits to a guess before anything moves
3. جرّب    Explore   the lab runs; the student changes values and sees the prediction hold or fail
4. القاعدة Name      one sentence + one formula, attached to what was just seen
5. تحقّق   Check     small checks with instant reason-first feedback; wrong answers never cost anything
6. مثال    Worked    one worked example, one step at a time, scene synced
7. أنت     Exam      an unseen variant in calm exam layout, no hints until submitted
```

Each lesson is data in `src/content/chapters/<slug>/lessons/` (Zod schema), rendered by one `LessonPlayer` (6-10 screens, one idea and one action per screen, progress saved on device). Students who already know a topic can pass a 3-question test to skip.
Each pattern ends with a **recipe card** (بطاقة الخطوات): the merged steps in a short copyable block.
Mixed practice returns patterns after a delay: in the exam nobody says which pattern a question is.

---

## 3. Site map

| Route | Page | Contents |
|---|---|---|
| `/` | Landing | Chapter cards: available / soon; "continue where you stopped"; one live mini-lab as the hero |
| `/mechanics/` | Chapter map | Modules, patterns, mastery colour per pattern, "start diagnostic" |
| `/mechanics/[module]/` | Lesson | Loop steps 1-3, one lab per idea |
| `/mechanics/patterns/[id]/` | Pattern | Loop steps 4-6 and the recipe card |
| `/mechanics/labs/[id]/` | Free lab | The lab with every control unlocked |
| `/mechanics/exams/[id]/` | Exam exercise | Original exam exercise, rebuilt, with "new numbers" |
| `/mechanics/mock/` | Mock exam | Timed, mixed, hints locked |
| `/mechanics/cheatsheet/` | Summary | Recipe cards and formulas; print stylesheet |
| `/sources/` | Sources | Credits for the teachers' booklets and official exams; corrections list |

Chapters are data: `src/content/chapters/<slug>/chapter.yaml` with `status: available | soon`.
The landing page reads that. Adding a chapter adds no page code.

---

## 4. Stack and setup

Versions checked on npm on 25 December 2026.

| Need | Choice | Note |
|---|---|---|
| Framework | Astro 7.5.3, static output | Already initialised |
| Interactive parts | React 19 islands (`@astrojs/react`) | |
| Content | MDX content collections, Zod schemas | |
| Math | `katex@^0.16`, `remark-math`, `rehype-katex`, `@astrojs/markdown-remark` | See AGENTS.md rules 1-2 |
| UI | shadcn components already installed, Tailwind 4 | |
| Shared state | `nanostores`, `@nanostores/react`, `@nanostores/persistent` | |
| Plots and scenes | Own SVG components; `d3-scale` and `d3-shape` for the maths only | |
| Animation | `requestAnimationFrame` hook for physics; `motion` for UI transitions | |
| Font | Self-hosted Arabic font (for example IBM Plex Sans Arabic) | No runtime CDN |
| Tests | Vitest, `fast-check`, Playwright, `@axe-core/playwright` | |

**Do not add** (and why):
- A chart library. Exam graphs need millimetre grid, tangent ruler, area shading and point reading.
- A physics engine (Matter, Rapier). Exam physics is idealised and must give exact, repeatable values.
- A computer algebra library. The formula tree in 6.2 covers what the chapter needs.
- A 3D library. Every situation in this chapter is planar.
- A drag-and-drop library at first. Pointer events on SVG are enough.

**shadcn right-to-left (do this first):**
1. Set `"rtl": true` in `components.json`.
2. Run `npx shadcn@latest migrate rtl` (the components are already installed).
3. `npx shadcn@latest add direction`.
4. `<html lang="ar" dir="rtl">`. Use logical classes (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`).
5. Open every overlay component (popover, tooltip, select, sheet) once and check its side and animation.

If the installed component style is not one the migration supports, follow the manual steps in shadcn's RTL docs.

---

## 5. Architecture

```
src/
  engine/                 pure TypeScript, fully unit-tested
    units/                quantities, dimensions, formatting
    expr/                 formula tree: evaluate, toTex, dimension
    physics/              models (6.3)
    measure/              tables, graphs, reading tolerance (6.4)
    patterns/             one file per pattern (6.5)
    diagnose/             mistake rules (6.6)
    generate/             seeded variants (6.7)
    exercise/             composer and checker (6.8, 6.9)
    mastery/              progress and review (6.10)
  content/
    chapters/mechanics/
      chapter.yaml
      lessons/*.mdx       prose + component tags only
      exams/*.yaml        one file per source exercise
      glossary.yaml
  components/
    ui/                   shadcn (existing)
    primitives/           Plot, Stage, Vector, Scrubber, Stepper, Formula ...
    interactions/         PredictGate, ForceBuilder, EquationBuilder ...
    labs/                 one folder per lab
    pattern/              PatternPlayer, HintLadder, Feedback, RecipeCard
    exam/                 ExamPaper, AnswerSheet, ReviewPanel
  stores/                 nanostores
  pages/
```

Dependency direction: `pages → components → engine`, and `content → engine ids`. Nothing imports upward.

---

## 6. The engine

```
 seed + scope
      │
      ▼
 generator ──► params ──► physics model ──► state(t), forces(t), events
      │                        │                    │
      │                        ▼                    ▼
      │                   measurement          scene + plots
      │               (table / graph as       (same numbers)
      ▼                 the exam gives it)
 pattern instances ──► steps ──► checker ──► diagnosis ──► feedback ──► mastery
                        │
                        └─► formula tree ──► symbolic TeX / substituted TeX / value / unit
```

One parameter object feeds everything, so the figure, the text and the answer cannot disagree.
(The source booklet has a figure labelled 30° beside a calculation using 60°. This design prevents that.)

### 6.1 Quantities

```ts
type Dim = { M: number; L: number; T: number };
interface Quantity {
  id: string;            // "v_lim"
  tex: string;           // "v_{\\ell}"
  nameAr: string;        // "السرعة الحدية"
  dim: Dim;
  unit: string;          // "m/s"
  value: number;         // always SI
}
```
- Store SI. Convert only at display (g, km, cm, ms, hours).
- One `format()`: significant figures, scientific notation as `a × 10ⁿ`, decimal **comma** on screen
  (the exam papers write `6,67`), Western digits. Inputs accept comma or point.
- `g` is a parameter of each exercise (9.8, 9.81 or 10). Never a global constant.

### 6.2 Formula tree: one formula, three renders

```ts
const vLim = def('v_lim',
  div(mul(sym('m'), sym('g'), sub(num(1), div(sym('rho_f'), sym('rho_s')))), sym('k')));

vLim.tex();              // v_l = m g (1 - ρf/ρs) / k
vLim.texWith(values);    // same layout with numbers and units
vLim.value(values);      // 2.41
vLim.dim(quantities);    // { M:0, L:1, T:-1 }  -> drives dimensional analysis
```
Operators needed: `num, sym, add, sub, mul, div, pow, sqrt, root3, sin, cos, neg`. About 150-250 lines.

This gives:
- Live substitution when a slider moves.
- Hover or tap a symbol → the matching vector or graph feature lights up.
- A dimension test on every formula in the library (`vLim.dim` must equal the declared dimension).
- The التحليل البعدي pattern for free.

A derivation is a list of `Step`s, each with the expression before, the operation ("نسقط على المحور"),
and the expression after. The stepper shows one step at a time and keeps the earlier ones visible.

### 6.3 Physics models

```ts
interface Model<P> {
  id: string;
  params: ParamSpec<P>;                   // unit, default, min, max, step, "nice" values
  derive(p: P): Record<string, Quantity>; // constants of the motion
  state(t: number, p: P): State;          // position, velocity, acceleration
  forces(t: number, p: P): Force[];       // { id, origin, vector, tex }
  events(p: P): PhysEvent[];              // stop, impact, apex, leaves the plane
}
```

| Model | Covers | Method |
|---|---|---|
| `VerticalMotion` | free fall; drag none / kv / kv²; buoyancy on or off; any initial velocity; parachute opening | Closed form for linear drag; RK4 for kv² |
| `Plane` | horizontal or inclined; friction; applied force at an angle; piecewise segments; up then back down | Exact piecewise constant acceleration |
| `CircularOrbit` | satellites and planets | Closed form |
| `EllipticOrbit` | Kepler 1 and 2, apogee and perigee | Solve Kepler's equation by Newton iteration; vis-viva |
| `Projectile` | launch from any height | Closed form (scope flag, see chapter file) |
| `CartPendulum` | Galilean and non-Galilean frames | Closed form |

Formulas the agent must get right:

- Linear drag: `τ = m/k`, `v_l = (m − ρ_f V) g / k`,
  `v(t) = v_l + (v0 − v_l) e^(−t/τ)`, `x(t) = v_l t + (v0 − v_l) τ (1 − e^(−t/τ))`.
- Quadratic drag: integrate `dv/dt = g' − (k/m) v|v|` with `g' = g (1 − ρ_f V / m)`. The `v|v|` keeps the
  drag opposite to the motion when the body goes up. Test against `v_l tanh(g' t / v_l)` for `v0 = 0`.
- Plane friction: it opposes velocity. At `v = 0` the body stays at rest if the other forces along the plane
  do not exceed `f`; it must not start moving backwards because of friction.
- Characteristic time on a graph: where the tangent at `t = 0` meets `v = v_l`. For quadratic drag this is a
  graphical definition; do not write `τ = m/k` there.

### 6.4 Measurement layer

Exam questions rarely give the model. They give **measurements**. This layer turns a model into what the
student sees on paper.

- `chronophotography(model, τ)` → dots and a table. Student computes `v_i = M(i−1)M(i+1) / 2τ` and
  `a_i = (v(i+1) − v(i−1)) / 2τ`.
- `examGraph(series, scale)` → millimetre-paper graph with the scale written the exam's way.
- `linearise(kind)` → `v² = f(d)`, `T² = f(r³)`, `v² = f(1/r)`, `a = f(v)`, `a = f(f)`, `x = f(t²)`.
- `ReadingTolerance` → every value read from a graph is accepted within a band (default ± half a small
  square). One source key accepts `a0` from 8.9 to 9.8 m/s² for this reason.

Graph tools the student can use: point reader, two-point slope ruler, tangent at a point, area under curve,
asymptote line. These are the only ways the exam extracts information, so practising them is practising the exam.

### 6.5 Pattern engine (the centre of the product)

A pattern is data plus small functions. Adding a question type adds one file.

```ts
interface Pattern<P> {
  id: string;                  // "F2"
  titleAr: string;             // "إيجاد المعادلة التفاضلية"
  triggers: string[];          // exam phrasings: "بين أن المعادلة التفاضلية ..."
  notToConfuseWith: string[];  // pattern ids
  needs: QuantityId[];
  gives: QuantityId[];
  visual: LabId;               // which scene accompanies the steps
  steps(ctx: Ctx<P>): Step[];
  recipeAr: string[];          // the merged, copyable steps
}

interface Step {
  kind: 'choose-system' | 'choose-frame' | 'place-forces' | 'pick-law' | 'project'
      | 'build-equation' | 'substitute' | 'compute' | 'read-graph' | 'conclude';
  promptAr: string;
  interaction: InteractionSpec;      // which component collects the answer
  expected: Expected;                // from the engine
  hints: [Hint, Hint, Hint, Hint];   // see 7.3
  highlight: SceneRef[];             // what lights up in the figure
  diagnose: MistakeRule[];
}
```

**PatternPlayer** renders any pattern in three modes from the same definition:

| Mode | Student does | Help |
|---|---|---|
| `watch` | clicks "next step" | full |
| `faded(n)` | the last `n` steps | hints on request |
| `solve` | everything | none until submitted |

Fading starts from the last step because the student first sees how the whole answer is built.

### 6.6 Mistake diagnosis (what replaces the teacher)

For each numeric or symbolic step, compute **what each known mistake would produce**. If the student's answer
matches one, say exactly that.

```ts
interface MistakeRule {
  id: string;
  compute(ctx): number | Expr;   // the answer this mistake leads to
  feedbackAr: string;            // one sentence: what happened + what to check
  show?: SceneRef;               // point at it in the figure
  drill?: PatternId;             // optional short repair exercise
}
```

Starter set:

| Mistake | Wrong result | Feedback idea |
|---|---|---|
| Forgot buoyancy | `v_l = mg/k` | point at Π in the force diagram |
| sin and cos swapped on the incline | `a = g cos α − f/m` | rotate the triangle and show the projection |
| Calculator in radians | `g sin(30 rad)` | ask them to check the calculator mode |
| Used `h` instead of `r = R + h` | v or T far too large | show h and r as two segments |
| km not converted to m | off by a power of ten | highlight the unit |
| Displacement given instead of distance | signed area | shade the two areas in two colours |
| Area read as a rectangle | `v_max × t` | shade the real shape |
| T left in hours | wrong `r` | highlight the unit |
| Sign of friction wrong | `a = g sin α + f/m` | show f against the velocity |
| Slope read with grid squares, not units | scaled slope | show the axis scale |

Rules:
- The generator rejects parameters where two mistakes give the same number.
- An unmatched wrong answer gets the next hint. Never a guess about what the student did.
- Sanity check step on every result: is it plausible? (Jupiter farther from the Sun than the Earth;
  friction not negative; `v_l` above every earlier `v` when starting from rest.)

### 6.7 Variant generator

This is what makes it not static.

```ts
generate(exerciseId, seed, difficulty) → { params, givens, answers }
```
Constraints every variant must pass:
1. Physically possible (`|sin α| ≤ 1`, body actually slides, orbit above the surface).
2. Readable: graph values land on grid lines where the question asks the student to read them.
3. Arithmetic is exam-like: given data has 2-3 significant figures.
4. Mistakes stay distinguishable (6.6).
5. The same seed always gives the same variant. The seed is in the URL hash, so a variant can be shared.

Three ways to change numbers:
- **Scrubber** on any underlined value in a statement: drag or type, and everything recomputes.
- **"أعطني أرقاماً جديدة"**: new seed.
- **"ماذا لو؟"** presets: no friction, double the mass, on the Moon, vacuum. Show old and new curves together.

### 6.8 Exercise composer

```yaml
# content/chapters/mechanics/exams/E10.yaml
id: E10
source: { year: 2009, stream: SE, page: 3 }
scope: core
model: VerticalMotion
params: { drag: linear, buoyancy: off, m: 100, k: 80, g: 10 }
present:
  - { type: graph, kind: a_of_v }
questions:
  - { pattern: F2 }
  - { pattern: F9, asks: [g, v_lim] }
  - { pattern: S2, of: k/m }
  - { pattern: F6 }
  - { pattern: F8 }
```
- Statements are rewritten in the guide's words from the parameters, so they follow the numbers.
- Later questions use the student's earlier value and mark the **method** (consequential marking).
  Otherwise one slip zeroes the exercise.

### 6.9 Answer checker

| Answer type | Input | Check |
|---|---|---|
| Number | keypad + unit picker | relative tolerance, or reading band for graph values |
| Expression | tap symbol tiles into a fraction or root builder | evaluate both at several random value sets |
| Differential equation | EquationBuilder: place terms with signs | same, after rearranging |
| Forces | ForceBuilder: drag arrows onto the body | set of forces, direction, relative length only when it matters |
| Graph choice or sketch | pick, or drag control points | features: start value, asymptote, slope sign, curvature |
| Justification | choose the reason, then order the sentence parts | exact set and order |

Free text is never graded by string matching. The student writes it on paper and compares with a model answer
beside a short self-check list.

### 6.10 Progress

- `localStorage` through `@nanostores/persistent`, inside try/catch. The site works if storage is blocked.
- Per pattern: `new → seen → guided → solo → mastered`, last date, mistake ids hit.
- Review intervals 1, 3, 7, 16 days; a failed review drops one level.
- Export and import progress as a short text code, so a student can change phones without an account.
- Diagnostic at chapter start: 8 quick items; mark what can be skipped. Always skippable itself.

### 6.11 Worked example: the tracer bullet (E10, pattern F2)

A parachutist, `m = 100 kg`, `f = k v`, `k = 80`, `g = 10`, no buoyancy.

| Step (kind) | Student does | Engine expects | Diagnoses |
|---|---|---|---|
| `choose-system` | taps the jumper + parachute | that body | chose the Earth |
| `choose-frame` | picks a frame and why | ground frame, Galilean for the duration | geocentric or heliocentric |
| `place-forces` | drags arrows | `P` down, `f` up | added Π (given as neglected); `f` along the motion |
| `pick-law` | picks a card | `ΣF_ext = m a_G` | first law |
| `project` | taps sign of each term on a downward axis | `+mg`, `−kv` | both positive |
| `build-equation` | places terms | `dv/dt = −(k/m) v + g` | `m` not divided out |
| `conclude` | matches `dv/dt = A v + B` | `A = −k/m = −0.8`, `B = g = 10` | sign of `A` lost |

While the student works, the right half of the screen shows the same object:
- after `place-forces`, the arrows appear on the falling figure;
- after `build-equation`, the line `a = −0.8 v + 10` draws itself, ending at `v_l = 12.5 m/s`;
- a scrubber on `k` then tilts that line and moves `v_l`, with the old line kept as a ghost.

```ts
export const F2: Pattern<FallParams> = {
  id: 'F2',
  titleAr: 'إيجاد المعادلة التفاضلية للسرعة',
  triggers: ['بيّن أن المعادلة التفاضلية للسرعة من الشكل', 'جد المعادلة التفاضلية التي تحققها السرعة'],
  notToConfuseWith: ['F3'],
  needs: ['m', 'g', 'drag'],
  gives: ['A', 'B'],
  visual: 'falling-body',
  steps: (ctx) => [chooseSystem(ctx), chooseFrame(ctx), placeForces(ctx), pickLaw(ctx),
                   projectDown(ctx), buildEquation(ctx), matchForm(ctx)],
  recipeAr: ['الجملة والمرجع الغاليلي', 'القوى الخارجية', 'ΣF = m·a ثم الإسقاط على محور موجه نحو الأسفل',
             'القسمة على m ثم المطابقة مع dv/dt = A·v + B'],
};
```
The first five step builders are shared with the plane and satellite patterns. That reuse is the point:
a student sees the same method everywhere, and the code writes it once.

---

## 7. Component library

Build once, reuse in every chapter.

### 7.1 Primitives
| Component | Job |
|---|---|
| `Stage` | SVG scene with world coordinates, camera fit, pointer handling |
| `Vector` | arrow with label, scale legend, optional components |
| `Body`, `Incline`, `Orbit`, `Fluid` | scene objects |
| `Plot` | axes, millimetre grid, multiple series, ghost series for comparison |
| `PlotTools` | reader, slope ruler, tangent, area, asymptote |
| `TimeControl` | play, pause, step one frame, scrub, speed |
| `Scrubber` | draggable number with unit, keyboard arrows, reset |
| `Formula` | renders a formula tree; symbols are tappable |
| `Derivation` | step-by-step board that keeps previous lines |
| `DataTable` | measured values, fillable cells |
| `EnergyBars` | الحصيلة الطاقوية: system circle, bars, arrows in and out |

### 7.2 Interactions
`PredictGate`, `ForceBuilder`, `AxisProjector` (rotate axes, drop components), `EquationBuilder`, `SortCards`,
`SpotTheError` (a wrong worked solution; tap the wrong line), `GraphPicker`, `GraphSketcher`,
`TriggerMatcher` (exam sentence → pattern), `StepOrderer`.

### 7.3 Hint ladder (same everywhere)
1. **Where to look:** highlights the part of the figure or statement.
2. **Which rule:** names the law.
3. **First line:** writes the start.
4. **Full step:** shows it, and the step counts as not mastered.

### 7.4 Lab contract
Every lab must:
- Keep **one persistent stage**; controls change overlays instead of replacing the screen.
- Open with a `PredictGate` in guided mode.
- Sync scene, vectors, graphs and formulas on one clock.
- Offer `step` mode: pause at each event and say in one line what changed.
- Show at most 3 sliders at a time; more sit under "متقدم".
- Have reset, and a "show as in the exam" toggle that turns the live scene into the exam figure.
- Work by touch, mouse and keyboard; respect reduced motion (show key frames instead).
- Put a text summary of the current state in an `aria-live` region.

---

## 8. Writing and design rules

### 8.1 Build it or write it

| The idea is | Use |
|---|---|
| a change over time | animation with scrubber |
| "if this grows, that..." | slider with a prediction first |
| a direction or a projection | draggable vectors |
| a method with ordered steps | stepper, then StepOrderer |
| telling two things apart | SortCards |
| a definition or a law to memorise | one short card, then a recall item |
| a fixed fact (value of G, a date) | one line of text |
| a derivation the exam asks for | Derivation board, then faded |

No interaction for its own sake: if nothing can be changed or decided, use a static figure.

### 8.2 Where to say more, where to cut
- **More:** choosing the system and frame; projection on axes; signs; reading graphs; the sentence the examiner
  wants in a conclusion; anything with a known mistake.
- **Less:** history, motivation, restating the figure, algebra the student already does.
- A student who is stuck gets **one new thing** (a picture, a smaller case), not the same text reworded.

### 8.3 Exam answer form
Model answers follow one skeleton, shown as a checklist:
الجملة المدروسة → المرجع (وسبب اعتباره غاليلياً) → القوى الخارجية → نص القانون → العلاقة الشعاعية →
المحور والإسقاط → العبارة الحرفية → التطبيق العددي مع الوحدة → الاستنتاج.

Where the exam expects something physics would refine, mark it: «المطلوب في البكالوريا» and one line
«للدقة».

### 8.4 Visual system
- Design for **390 × 844 px** first. On every interaction screen, figure + question + choices + fixed bottom primary button fit together. One main button per screen.
- Inside a lesson or exercise: hide site header and footer; show close, progress bar, content, primary button.
- No internal codes (`F2`, `F9`, `E10`, `"المرحلة"`) in student-visible UI. Counts are computed from published content; unbuilt items say `"قريباً"`.
- Remove the `rtl-check` link from production navigation (keep the route for tests).
- Playful, lively style suited to 17-18 year olds (rounded shapes, one bright accent per module, pressed-button feel, one small original character for hooks and feedback). Exam exercises and the mock exam stay calm and look like the exam.
- Dark and light themes from CSS variables; exam graphs stay on light paper in both.
- One colour per force everywhere, always with a letter label too: `P` red, `R` blue, `f` orange,
  `Π` teal, `F` or `T` purple. Velocity green, acceleration magenta.
- Feedback within 100 ms (colour, icon, short motion, one sentence why). Respect reduced motion.

---

## 9. Accessibility, performance, offline
- Design at 360 px first; touch targets at least 44 px; no hover-only information.
- Contrast 4.5:1 for text; colour is never the only signal.
- Lesson pages stay static HTML; labs hydrate with `client:visible`.
- One `requestAnimationFrame` loop per visible lab; stop off-screen and in background tabs; clamp the time step.
- Budget per lesson page: at most 200 KB of compressed JavaScript.
- Offline: a service worker caching the chapter, added after the content is stable. Show cache size.

## 10. Testing
| Layer | Test |
|---|---|
| Engine values | `verification.md` numbers (computed independently, not copied from keys) |
| Physics laws | property tests: energy conserved without friction; `v → v_l`; `k → 0` gives free fall; `T²/r³` constant; `r_p v_p = r_a v_a` |
| Formulas | dimension of every definition equals its declared dimension |
| Generator | 1,000 seeds per exercise satisfy all constraints |
| Diagnosis | each rule fires on its own wrong value and on no other |
| RTL | screenshot of a fixed page with inline math, display math and a plot |
| Flows | Playwright: solve one pattern right, wrong, and with hints |
| Accessibility | axe on each route |

A passing test does not prove the Arabic or the physics reads well. A human reads every screen once.

---

## 11. Build phases

Each phase ends with something a student could use. Do not start a phase before its blockers pass.

### Phase 0: Foundations (blocks everything)
RTL migration, fonts, math pipeline, pins, layout, theme tokens, test setup, `chapter.yaml` schema, landing page
with one "available" card.
**Done when:** RTL screenshot test passes with inline math, display math and an SVG axis with a negative number.

### Phase 1: Tracer bullet (blocked by 0)
One exercise, E10 (linear drag, `a = f(v)`), through every layer: quantities, formula tree, `VerticalMotion`,
graph, patterns F2 and F9, checker, two diagnoses, variant seed, progress.
**Done when:** a new student can watch, do faded, then solve a new variant on a phone.
**Stop here and get the owner's approval.** Every later phase copies this shape.

### Redesign Stage A: Audit & Visual Direction (blocks Stage B)
`git status`, 390 px audit of current screens with screenshots, standalone `/design/` page with four static screens (chapter path, lesson predict, lesson explore, exercise question) in two visual styles.
**Done when:** owner approves a visual style on `/design/`.

### Redesign Stage B: One Complete Vertical Slice (blocked by Stage A)
`LessonPlayer`, Lessons 1 and 3 for السقوط الشاقولي, E10 exercise in the new calm exam layout (no pattern/mode tabs; collapsible statement), and the new vertical chapter path with one "continue" CTA and zero internal codes.
**Done when:** 390 × 844 view-fit and no-internal-codes Playwright tests pass; owner tests on a phone with a student.

### Phase 2 / Redesign Stage C: Falling bodies (blocked by Stage B)
Lessons 2, 4, 5, 6 for السقوط الشاقولي (`L7–L10` interactive labs inside explore screens), all remaining F patterns, and all 12 fall exercises in the same vertical path.
**Done when:** all 6 lessons and all 12 fall exercises run with new numbers and pass verification.

### Phase 3: Newton, planes, energy (blocked by 1)
Frames, ForceBuilder, AxisProjector, `Plane`, chronophotography, EnergyBars, P and G patterns, plane exercises.
**Done when:** the 7 plane exercises and the plane parts of mixed ones pass.

### Phase 4: Satellites and planets (blocked by 1)
`CircularOrbit`, `EllipticOrbit`, orbit labs, Newton's cannon, S patterns, satellite exercises.
**Done when:** the 17 satellite exercises pass and each source error in them is handled.

### Phase 5: Recognition, mixed practice, mock exam (blocked by 2, 3, 4)
TriggerMatcher, mixed review, diagnostic, mock exam, cheatsheet, print.
**Done when:** the success test in section 1 can be taken and scored.

### Phase 6: Projectiles and extras (blocked by the scope check)
Only after the scope is confirmed (`CHAPTER-mechanics.md`, "Scope").

### Phase 7: Polish and release
Offline cache, performance budget, accessibility pass, full human read-through, sources page.
**Then give it to 3 real students and watch them without helping.** Fix where they stall.

---

## 12. How to brief the agent

One phase per session:

```
Read AGENTS.md, docs/PLAN.md sections 5, 6 and 11, and docs/CHAPTER-mechanics.md for the modules involved.
Build Phase N only. First list the files you will create and the tests that prove "Done when"; wait for my OK.
Write engine tests from docs/verification.md before the engine code.
Finish with: what was built, test output, screenshots at 360 px, what you skipped, open questions.
```

For Claude Code, add a `CLAUDE.md` containing the single line `@AGENTS.md`.

## 13. The linked skills: what to use

Do not install all seven. They contradict this stack and each other. Their good ideas are already in this plan.

| Skill | Taken | Left out, and why |
|---|---|---|
| `rlfordon/teaching-explainer` | predict then reveal, retrieval, feedback that teaches | single-file HTML output |
| `Wamikmk/interactive-educator` | puzzle → explore → name → challenge; persistent stage | single file, fixed 4 screens |
| `mikedyan/interactive-course` | every screen asks for a decision | new mechanic on each screen (hurts pattern repetition), confetti, timed rounds |
| `Yaxin9Luo/explainer-skill` | conclusion first; recompute every number | chat and video focused |
| `joeseesun/qiaomu-learning` | cumulative board; smallest next clue | chat tutoring |
| `jamesrochabrun/skills` math-teacher | sliders, hint levels | points and streaks; paths hard-coded to the author's machine |
| `mattpocock/skills` | tracer-bullet phases, blocking edges, independent expected values, lean agent file | |

If you want to install any, install only `tdd` and `writing-for-agents` from `mattpocock/skills`.
