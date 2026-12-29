# Brief: chapter «قوانين نيوتن والمستوي الأفقي والمائل»

This is old Phase 3, rebuilt lesson-first. Where it conflicts with `docs/PLAN.md`, this brief wins.
Read: `AGENTS.md`, `docs/redesign-brief.md`, `docs/CHAPTER-mechanics.md`, `docs/verification.md`.
Source PDFs: `docs/data/mechanic/` (read pages as images).
Skills: `frontend-design`, `mobile-ux-design`, `animate`, `learning-experience`, `shadcn`,
`test-driven-development`, `browser-testing-with-devtools`.

## 0. Two fixes first (found in the current code)

**A. The answer field leaks the answer.** In `ExamRunner.tsx` the +/- step size and the `×10ⁿ` button
are computed from `expected`. Pressing `×10ⁿ` writes the correct power of ten. Nothing in an input
control may depend on the expected value. Add a test: the same key presses give the same text for
two different expected values.

**B. Exercises only ask for numbers.** Every question in `src/lib/exams.ts` is a numeric value.
Real papers ask to draw forces, derive equations, state laws, justify and read or draw graphs.
This chapter must cover all question types. Falling bodies gets the same upgrade afterwards.

## 1. Answer inputs
One component per kind of answer. Never a bare text field with +/- for a measured or computed value.

| The question asks | The student does |
|---|---|
| Read a value from a graph | drags a reader on the graph; guide lines snap to the grid; confirms |
| Slope or area | places two points, or shades the region, then enters the result |
| Compute a number | own keypad: digits, comma, sign, delete, `×10ⁿ` (the student types n) |
| Derive an expression | symbol tiles into fraction, root, sin, cos slots |
| Differential equation | builds it from signed terms |
| Represent forces | drags arrows onto the body; direction snaps |
| Draw or pick a curve | drags control points, or picks and then justifies |
| State a law or justify | orders sentence parts |

Keypad rules:
- Fixed at the bottom; the phone keyboard never opens. A physical keyboard still works.
- Keys are set **per chapter**, not per question, so they give no clue. No log or exp here.
- The unit is chosen from chips that include wrong but believable units.
- Show the typed value rendered as maths. Accept comma or point.
- +/- and sliders stay only for changing lab parameters.
- Build it config-driven, so later chapters add keys without new code.

## 2. The lab: «مختبر المستوي»
A playground where the student does things and sees consequences. Its own node in the path.

### 2.1 What the student touches
- Drag the top of the plane to change α (snaps every 5°, shows the arc).
- Drag the body to set the start; drag an arrow tip from it for initial speed.
- Drag a pull force; its length is the value and its angle is free.
- Surface chips: جليد / خشب / مطاط set `f`. Stack mass blocks on the body.
- One large launch button, pause, frame step, slow motion, reset.
Every drag also has a keyboard and slider alternative.

### 2.2 How it must look
Aim: a clean physics bench, not a flat diagram.
- Layers, back to front: soft studio backdrop; floor with contact shadow; plane with real thickness
  and a surface material (ice sheen, wood grain, rubber dots) that changes with the chip; metre ruler.
- Bodies: a wooden crate with metal corners (sliding), a cart with turning wheels (frictionless).
  No rolling balls: rotation is not in this programme.
- Motion: ghost images every τ, dust when sliding with friction, a small settle when stopping,
  stopwatch and speed readout.
- Forces from the centre G, to scale, with PLAN's colours and letter labels. A toggle splits `P`
  into its two components along tilted axes, animated.
- Under the scene: x(t), v(t), a(t) and energy bars on the same clock. Tap one to enlarge it.
- Light and dark themes; exam graphs stay on light paper.

### 2.3 How to build it
- SVG scene with gradients and shadows; one canvas overlay only for dust and trails.
- No game physics engine and no 3D. Position always comes from the `Plane` model in `src/engine`.
- World units are metres; the camera fits the scene to the space.
- Animate transforms only; one rAF loop; stop when off screen. Reduced motion shows strobe frames.
- Smooth on a mid-range Android phone.

### 2.4 Missions (free play is also open)
Each is **توقّع → جرّب → فسّر**. Unlimited attempts, no penalty, new numbers on demand.
1. أوقف الصندوق عند النقطة C.
2. اجعله ينزل بسرعة ثابتة.
3. ضاعف الكتلة دون احتكاك: هل يصل أسرع؟
4. اقذفه صعوداً ليبلغ العلامة ثم تابع عودته.
5. طابق بيان v(t) المعطى بضبط α و f.
6. احسب f من التصوير المتعاقب لحركة صوّرتها أنت.

A mission is passed when the engine confirms the goal within tolerance. Then ask one "why" question.

## 3. Lessons
Order in each: مشكلة → توقّع → جرّب → القاعدة → تحقّق → مثال محلول → بطاقة الخطوات.

| # | Opens with | The student does | Ends able to |
|---|---|---|---|
| 1 | لماذا يتوقف الصندوق الذي دفعته؟ | removes friction step by step | state the first law with «محصلة القوى» |
| 2 | لماذا يميل الخيط في الحافلة؟ | switches between ground and bus view | choose a Galilean frame |
| 3 | دفعتان مختلفتان، أيّ تسارع؟ | changes F and m | apply `ΣF = m a` |
| 4 | من يدفع من؟ | two skaters push each other | place action and reaction on two bodies |
| 5 | كيف نسحب بأقل جهد؟ | rotates the pull force | project on two axes with friction |
| 6 | لماذا ينزلق على المائل؟ | tilts the plane, splits P | get `a = g sin α − f/m` |
| 7 | آلة صوّرت الحركة: ماذا نعرف؟ | measures dots, builds v(t) | get a from slope, distance from area |
| 8 | بأي سرعة يصل إلى الأسفل؟ | builds energy bars for a chosen system | write the conservation equation |

Each lesson ends with one lab mission.

In the student path, lessons 1-4 come **before** falling bodies, because it depends on the second law.
The path now has two topics: give it a topic switcher instead of one long list.

## 4. Exercises
Keep **every question of the original paper**, rewritten in the guide's words.

| Exercise | Core skill | Special interaction |
|---|---|---|
| E04 braking car | `v² = f(d)` | plot points from the table, draw the line |
| E11 incline, camera | table → v(t) | plot, slope, shaded area |
| E19 pushed crate | read two curves | identify x(t) and v(t), draw a(t) |
| E24 thrown up the incline | choose the graph | pick one of four, then justify |
| E31 pulled box | two phases | angled force diagram |
| E48 chronophotography | measure motion | tap dots to get v and a |
| E55 up then down | graph + energy | redraw v(t) for the rough part |

Plane parts of mixed exercises come in a later wave.
Use the values in `docs/verification.md`. For E04 and E55, derive values from the page images, add them
there, and write the tests first. Never copy printed answers.

## 5. Stages. Stop after each and wait for approval.

**A.** Fix 0A. Build on `/design/`: the keypad, the graph reader, and the lab scene with one crate on
one plane. Record a 10-second video at 390 px and one at 1366 px. **STOP.**

**B.** `Plane` model with tests, full lab with missions 1-3, lessons 5 and 6, exercise E11 with all its
questions. **STOP** for a phone test with a student.

**C.** Lessons 1-4, 7, 8, missions 4-6, the other six exercises, topic switcher. **STOP.**

## Done means
- Lint, typecheck, unit, build and Playwright pass at all five viewports.
- No page scroll on lesson, lab and exercise screens; the lab scene and launch button stay in view.
- A test shows lab positions equal engine values at several times.
- The lab works with touch only and with keyboard only.
- No input control depends on the expected answer.
- You have watched your own recordings and fixed what looks wrong.
- End with: built, tested, skipped, open questions.
