# Chapter: تطور جملة ميكانيكية

Streams: علوم تجريبية، رياضيات، تقني رياضي.

## 0. Scope: confirm before Phase 6

- The theory file in the source set carries the **2021-22** progression. It removes projectile motion
  (حركة القذيفة), the second-law experiment and the limits of Newtonian mechanics, and says to avoid
  pulley-and-string systems.
- Current Bac 2027 revision material, for example
  <https://baczone.app/summaries/sciences/phy-sci-u5>, lists projectile motion, the limits of Newtonian
  mechanics and Euler's method.
- A third-party exam blog links a 2026-27 distribution file that could not be opened while writing this plan:
  <https://drive.google.com/file/d/1OScUa10cBiDtAdilzxsVb9YSgJ8Dt_-c/view>. Check it, or ask a current teacher.

Every module and exercise carries `scope: core | verify | off`. Changing scope is a data edit.
Default: projectiles `verify`, pulley systems `off`, circular tracks `off`.

## 1. Sources

| File | Use it for |
|---|---|
| مفاهيم أساسية (26 p., ف. فرقاني) | frames, vectors, work and energy, solved basics |
| ملخص شامل (26 p., الأستاذ بلال) | formula and differential-equation cases |
| الوحدة تحت المجهر النظري (23 p.) | official objectives, lessons, progression |
| بكالوريات الوحدة (49 p., م. عمورة) | p. 1-24: 60 exam exercises 2008-2018; p. 25-49: answers (with errors) |

Text extraction from these PDFs gives garbled Arabic (checked on the summary and exam files). Render pages to
images and read them. Do not ingest extracted text.

The exam set stops at 2018. Add 2019-2026 exam exercises when you have them and re-count the patterns.

## 2. Exercise inventory

| Family | Count | Exercises | Scope |
|---|---|---|---|
| Satellites and planets | 17 | E01 03 08 09 12 18 20 23 28 30 33 38 43 45 50 57 60 | core |
| Vertical fall | 12 | E06 10 13 14 21 25 29 32 39 54 56 58 | core |
| Plane only | 7 | E04 11 19 24 31 48 55 | core |
| Mixed (plane, fall or track + another part) | 11 | E02 22 27 35 37 40 44 46 51 52 53 | partly |
| Projectile only | 10 | E05 07 15 16 26 36 41 47 49 59 | verify |
| Pulley systems | 3 | E17 34 42 | off |

For mixed exercises, ship the in-scope questions and gate the rest by `scope`.

## 3. Modules

Each lesson follows predict → explore → name (PLAN section 2).

### M0. أدوات أساسية
| Idea | Lab |
|---|---|
| المرجع، المعلم، نسبية الحركة | bus and platform; switch the observer, watch the trail change |
| تحليل شعاع إلى مركبتين، الإشارة | drag a vector; components and signs update |
| شعاع السرعة وشعاع التسارع | move a point along a path; `v` tangent, `a` from `Δv` built visibly |
| طبيعة الحركة (`a·v`) | draw a `v(t)` graph; a car obeys it; the table of signs fills itself |
| التصوير المتعاقب | **L1** |

**L1 Chronophotography.** A moving body leaves dots every `τ`. Tap two neighbours to build `v_i`, then two
velocities to build `a_i`; the table fills; the dots become a `v(t)` graph.
Controls: `τ`, acceleration, initial speed. Predict: "are the dot gaps equal when a ≠ 0?"

### M1. قوانين نيوتن
| Idea | Lab |
|---|---|
| مبدأ العطالة، المرجع الغاليلي | **L3** cart with a hanging ball: ground view and cart view |
| القانون الثاني | **L4** |
| الفعلان المتبادلان | two skaters; the pair of forces acts on two different bodies |
| القوى الداخلية والخارجية | draw the system boundary; internal pairs fade out |

**L3** Controls: cart acceleration, observer. Predict: "which way does the ball lean when the cart speeds up?"
**L4 Force builder.** Drag forces onto a body; the sum is drawn tip to tail; `a` follows `ΣF/m`; the body moves.
A wrong or missing force makes the motion differ from the given one, shown side by side.

### M2. المستوي الأفقي والمائل
**L5 Incline.** Controls: `α`, `m`, `f`, `v0`, applied force and its angle. Rotate the axes and watch `P`
split into `mg sin α` and `mg cos α`. Scene, `v(t)`, `a(t)` and `x(t)` run on one clock.
Predict: "double the mass with f = 0: does the body arrive sooner?"
Challenges: find `f` so the body stops exactly at C; launch it up and watch the sign change in the equation.

State the assumption `f = constant`. In this chapter it does not depend on the normal reaction.

### M3. العمل والطاقة
| Idea | Lab |
|---|---|
| عمل قوة ثابتة | rotate the force; the work bar goes positive, zero, negative |
| عمل الثقل لا يتعلق بالمسار | two paths, same heights, same work |
| الحصيلة الطاقوية ومعادلة الانحفاظ | **L6** |

**L6.** Choose the system (body, or body + Earth). The same motion then shows `W(P)` as a transfer or `E_pp` as
a store. The equation is assembled from the bar diagram, never typed from memory.

### M4. السقوط الشاقولي
| Idea | Lab |
|---|---|
| دافعة أرخميدس | **L7** submerge a sphere; displaced fluid weighed beside it |
| الاحتكاك `kv` و `kv²` | **L8** |
| حل المعادلة خطوة بخطوة | **L9** |
| استغلال البيانات | **L10** |

**L8 Falling body (flagship).** Toggles: Π on/off; drag none / `kv` / `kv²`. Sliders: `m`, `k`, `v0`.
The differential equation rewrites itself as toggles change; `v_l`, `a0`, `τ` update; force arrows grow and
shrink during the fall; earlier runs stay as ghost curves.
Predict: "after v reaches v_l, what are the forces?"
Presets: vacuum; parachute opening (`v0 > v_l`, the body slows down); ball filled with water.

**L9 Euler.** `v(t+Δt) = v(t) + a(t)·Δt`, one row per click; each row draws one segment of the curve.
Shrink `Δt` and compare with the exact curve.

**L10 Graph workshop.** Tangent at `t = 0`, asymptote, area, slope of `a = f(v)`, linearisations. Used by all
modules.

### M5. الكواكب والأقمار
**L11 Newton's cannon.** Raise the launch speed: falls back, falls further, keeps falling (orbit), leaves.
This answers "why does the satellite not fall?": it is falling, and gravity is the only force.

**L12 Circular orbit.** Sliders: `r`, central body. `v`, `T`, `F` update; each satellite adds a point to
`T² = f(r³)` and `v² = f(1/r)`; the slope gives the central mass. Geostationary mode: Earth rotates under the
satellite; break each of the three conditions and see the ground track move.

**L13 Kepler.** Drag the eccentricity; equal time sectors shade; speed arrow changes between apogee and
perigee; `r·v` shown equal at both.

Also: الحركة الدائرية المنتظمة (`a = v²/r`) by subtracting two velocity arrows.

### M6. حركة القذيفة (`scope: verify`)
**L14.** Sliders: `v0`, `α`, `h`. Horizontal and vertical shadows move separately; trajectory, apex, range;
target challenges from the exam contexts (basket, goal, trench).

### M7. حدود ميكانيك نيوتن (`scope: verify`)
One short static lesson with an energy-level diagram.

## 4. Patterns

Count = exercises (of 60) that contain the pattern; in brackets, of the 36 with no scope question.
Build in order of count.

### Satellites
| ID | النمط | How the exam asks | Merged steps | Typical mistake | Count |
|---|---|---|---|---|---|
| S4 | الدور وعلاقته بالسرعة | أوجد عبارة الدور | `T = 2πr/v` → substitute `v` → `T = 2π√(r³/GM)` | `h` used as `r` | 15 (15) |
| S3 | بيّن أن `v = √(GM/r)` | بتطبيق القانون الثاني بيّن أن | system, geocentric or heliocentric frame → one force → normal axis `a = v²/r` → solve | tangential axis; `m` left in | 14 (14) |
| S1 | تمثيل قوة الجذب وعبارتها | مثّل ثم اكتب العبارة | arrow toward the centre → `F = GMm/r²` | `r` not squared | 12 (12) |
| S5 | قانون كبلر الثالث | بيّن أن `T²/r³` ثابت | from S4, square → `4π²/GM` → number, unit | unit of the constant | 11 (11) |
| S7 | القمر الجيومستقر | هل يمكن اعتباره جيومستقرا؟ | three conditions → compare `T` with 24 h | equatorial plane forgotten | 9 (9) |
| S9 | المرجع المناسب | ما هو المرجع؟ عرّفه | name → origin → axes → why Galilean | frames mixed up | 9 (9) |
| S2 | التحليل البعدي | باستعمال التحليل البعدي | isolate → replace by `[M],[L],[T]` → unit | dimension of force | 6 (6) |
| S6 | كتلة الجسم المركزي | استنتج من البيان | slope → match with the theory line → `M` | axis powers of ten | 6 (6) |
| S8 | قانونا كبلر 1 و 2 | اذكر / قارن السرعتين | focus; equal areas → faster when closer | centre used as focus | 5 (5) |

### Vertical fall
| ID | النمط | How the exam asks | Merged steps | Typical mistake | Count |
|---|---|---|---|---|---|
| F3 | السرعة الحدية | استنتج `v_l` | graph asymptote, or set `dv/dt = 0` | reading the last point, not the asymptote | 13 (12) |
| F2 | المعادلة التفاضلية | بيّن أن المعادلة من الشكل | system, frame, forces → law → project on downward axis → divide by `m` → identify `A`, `B` | sign of Π; `ρ` of fluid and solid swapped | 12 (11) |
| F6 | ثابت الاحتكاك `k` | احسب `k` وحدد وحدته | use the permanent regime → isolate → unit | Π forgotten | 9 (9) |
| F1 | تمثيل القوى | مثّل القوى في اللحظة… | `P` down, Π up, `f` against `v`; none of `f` at `t = 0` from rest | `f` drawn at `t = 0` | 8 (8) |
| F4 | `a0` ودافعة أرخميدس | ماذا تستنتج؟ | tangent slope → compare with `g` | concluding without comparing | 7 (7) |
| F8 | رسم كيفي | مثّل كيفيا في الفراغ | start value, slope, asymptote | curve drawn for vacuum | 6 (6) |
| F7 | النظامان | حدد النظام الانتقالي والدائم | split the time axis → name each motion | boundary put at the start | 5 (5) |
| F10 | اختيار النموذج | أيّ تمثيل مرفوض؟ | compare predictions with `a0` and `v_l` | choosing by looks | 3 (3) |
| F11 | السقوط الحر | جد المعادلات الزمنية | `a = g` → integrate with initial values | sign with axis upward | 3 (3) |
| F9 | بيان `a = f(v)` | باستغلال البيان | line `a = Av + B` → match terms | intercept and slope swapped | 1 (1) |
| F5 | الزمن المميز | عيّن `τ` | tangent meets `v = v_l`; linear drag `τ = m/k` | `m/k` used for `kv²` | 1 (1) |

### Plane and energy
| ID | النمط | Merged steps | Typical mistake | Count |
|---|---|---|---|---|
| P3 | قوة الاحتكاك أو الجر | law, project, solve; or compare `a_exp` with `g sin α` | sin/cos; sign of `f` | 16 (7) |
| P2 | التسارع بالقانون الثاني | system, frame, forces → project → `a` | missing force | 14 (4) |
| P1 | طبيعة الحركة | path shape + sign of `a·v` + is `a` constant | "a < 0 means slowing" | 11 (7) |
| P6 | معادلة انحفاظ الطاقة | system → states → transfers → equation | `E_pp` and `W(P)` both counted | 11 (4) |
| P4 | من المنحنى `v(t)` | slope = `a`; area = distance | displacement for distance | 10 (6) |
| P7 | بيان خطي `v² = f(x)` | theory line → match slope and intercept | read grid squares as units | 6 (1) |
| P9 | المعادلات الزمنية والتوقف | integrate → `v = 0` for stop | motion continued after stop | 3 (2) |
| P5 | التصوير المتعاقب | `v_i` then `a_i` from neighbours | `τ` instead of `2τ` | 1 (1) |
| P8 | اختيار البيان الصحيح | sign of `v` in each phase | graph of speed for velocity | 1 (1) |
| G1 | نص القانون | recall exact wording, then order-the-words check | "قوة" for "محصلة القوى" | 10 (10) |

### Projectiles (`scope: verify`)
| ID | النمط | Count |
|---|---|---|
| J2 | معادلة المسار `y = f(x)` | 17 |
| J1 | المعادلات الزمنية | 14 |
| J3 | الذروة والمدى | 6 |
| J4 | هل يتحقق الهدف؟ | 6 |

Counts come from hand-tagging page images. Re-check each exercise's tags while building it.

## 5. Recognition table (seed for TriggerMatcher)

| The sentence contains | Think |
|---|---|
| "بيّن أن المعادلة التفاضلية" | F2 (or plane): law + projection |
| "السرعة الحدية" / "النظام الدائم" | `dv/dt = 0` |
| "في اللحظة t = 0" with a fall | `f = 0`, tangent gives `a0` |
| "باستغلال البيان" + straight line | write the theory line, match slope and intercept |
| "بتطبيق مبدأ انحفاظ الطاقة" | choose the system first |
| "دور" + "قمر" | S4 then S5 |
| "التحليل البعدي" | S2 |

## 6. Special content rules for this chapter
- Where the source applies `v = √(GM/r)` to apogee and perigee (E57): give the expected exam answer, then
  show that it breaks `r·v = const`, and give the exact values.
- Where a source explains orbit by centrifugal force (E09 key): replace with Newton's cannon.
- The total energy of a satellite computed with `mgh` (E08 key) is invalid. Drop the question.
- Connected bodies (if ever enabled): state "inextensible massless string, ideal pulley" before `T1 = T2`.

## 7. Arabic glossary (use one term each)
المرجع، المعلم، الجملة المدروسة، القوى الخارجية، محصلة القوى، القانون الثاني لنيوتن، الإسقاط، الثقل،
قوة رد الفعل، قوة الاحتكاك، دافعة أرخميدس، المعادلة التفاضلية، السرعة الحدية، الزمن المميز، النظام
الانتقالي، النظام الدائم، التسارع الناظمي، الدور، القمر الجيومستقر، التصوير المتعاقب، الحصيلة الطاقوية.

Keep them in `glossary.yaml` with a one-line definition; a term is tappable everywhere.
