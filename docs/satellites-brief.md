# Brief: repair the plane topic, then build «حركة الكواكب والأقمار»

Read first: `AGENTS.md`, `docs/redesign-brief.md`, `docs/CHAPTER-mechanics.md`, `docs/verification.md`.
Source PDFs: `docs/data/mechanic/` (read pages as images).

## Rule for all work from now on
Everything you build appears in the real student routes and is reachable from `/mechanics/`.
No demo, design or showcase routes. Delete `/design/`; move the components still in use out of
`components/design/`. This replaces the `/design/` steps in earlier briefs.

## Part 1. Repair the plane topic (stop and show me before Part 2) [DONE, move to 2]


## Part 2. Satellites and planets

A third topic in the path switcher. 17 exam exercises use it.

### 2.1 One universe the student controls
One scene grows from lesson to lesson and is also the free lab (`عالمي`).
- The student **drags the velocity arrow** of a satellite like a slingshot, commits a guess, then launches.
- Outcomes come from real physics: falls back, ellipse, circle, leaves. Launch direction is tangential.
- While flying: gravity arrow grows as it comes closer; dots are dropped at equal time steps, so speed
  is visible; time can be sped up or slowed.
- Earth and orbit distances are to scale; the satellite icon is enlarged and labelled as such.
  Solar-system views say "ليس بالمقياس".

### 2.2 Look
Deep-space backdrop with quiet stars, a lit Earth with day and night sides and a thin atmosphere,
Algeria marked, a clean trail. Use a public-domain Earth image stored locally with credit, or draw it.
SVG plus one canvas for stars and trails. No 3D library. 60 fps on a mid-range Android phone.
The scene stays dark in both themes; exam figures stay on light paper.

### 2.3 Lessons
| # | Opens with | The student does | Ends able to |
|---|---|---|---|
| 1 | لماذا لا يسقط القمر الصناعي؟ | fires Newton's cannon faster and faster | explain orbit as permanent fall |
| 2 | ما الذي يشدّه؟ | drags it away; the force arrow shrinks | use `F = GMm/r²` |
| 3 | كيف يتسارع وسرعته ثابتة؟ | subtracts two velocity arrows | show `a = v²/r` toward the centre |
| 4 | كم يجب أن تكون سرعته؟ | finds the circle at several heights; changes its mass | derive `v = √(GM/r)` |
| 5 | كيف نزن كوكباً لا نلمسه؟ | times moons, plots `T²` against `r³` | get Kepler 3 and the central mass |
| 6 | من أين ننظر؟ | switches geocentric and heliocentric views | choose and define the frame |
| 7 | لماذا يبقى الصحن موجّهاً ولا يتحرك؟ | breaks each condition and watches the ground track on a map | state all three geostationary conditions |
| 8 | لماذا يسرع ثم يبطئ؟ | paints equal-time areas on an ellipse | use Kepler 1 and 2 |

Order in each: مشكلة → توقّع → جرّب → القاعدة → تحقّق → مثال محلول → مهمة → **علّمه** → بطاقة الخطوات.
Dimensional analysis is practised inside lessons 2 and 5.

### 2.4 «علّمه»: the student becomes the teacher
A classmate character says something wrong. The student must (1) spot the error, (2) prove it in the
scene, (3) build the right explanation from sentence parts.
- "لا يسقط لأنه لا توجد جاذبية هناك" (at 400 km gravity is still about 89% of ground level)
- "قوة طاردة مركزية توازن الجذب"
- "القمر الأثقل يدور أسرع"
- "كل قمر دوره 24 ساعة جيومستقر"
- "في المدار الإهليلجي السرعة ثابتة"
All checking is done by the engine and fixed answers. No AI chat.

A topic is mastered when the student passes its missions, its «علّمه» items and unseen exam variants
without hints.

### 2.5 Missions
1. ضع القمر في مدار دائري على ارتفاع 800 km.
2. ضاعف الدور: أين يجب أن يكون؟
3. ثبّت قمراً فوق الجزائر العاصمة قدر ما تسمح به الفيزياء (discover that it can only stay over the equator).
4. احسب كتلة كوكب مجهول من قمرين.
5. اجعل سرعته عند الحضيض ضعف سرعته عند الأوج.

A mission passes only by engine check.

### 2.6 Exercises
E01, 03, 08, 09, 12, 18, 20, 23, 28, 30, 33, 38, 43, 45, 50, 57, 60.
Keep every question of each paper and use the matching input: force arrows, derivation tiles, graph
reading, keypad, sentence ordering. Apply `docs/verification.md`: E09 force is 447 N and there is no
centrifugal force; E45 has a misprinted Jupiter period; E57 applies the circular formula to an
ellipse; drop the energy question of E08.

### 2.7 Engine
`CircularOrbit` and `EllipticOrbit` in `src/engine`, with tests: `T²/r³` constant; `r_p v_p = r_a v_a`;
equal times sweep equal areas; positions in the scene equal engine values.

## Stages. Stop after each.
1. Part 1.
2. Engine, the scene, lesson 1 complete (with mission and «علّمه»), live in the path.
3. Lessons 2-8 and missions.
4. Exercises.

## Done means
- Lint, types, unit, build and Playwright pass at all five viewports, with no page scroll on lesson,
  lab and exercise screens.
- A test walks every lesson screen and checks the figure belongs to its topic.
- A test shows each mission fails on its starting state and passes on a correct one.
- You looked at every screen and listed what you fixed.
- End with: built, where to click to see it, tested, skipped, open questions.

## Expanded free lab (`عالمي` workbench)
Committed extensions at `/mechanics/labs/orbits/`:
- **Three independent state domains:** physics configuration, camera navigation (zoom, pointer-anchored wheel zoom, two-finger pinch, pan mode, fit-to-orbit, reset view), and deterministic playback (scrubber, step `Δt`, speed multipliers, engine-derived event markers).
- **Generalized 2D two-body solver (`solveOrbitFromState`):** arbitrary initial velocity direction (`v_r`/`v_t`), signed angular momentum (prograde/retrograde), adaptive RK4 for impact/radial/escape paths, exact body-intersecting ellipse collision detection, full diagnostics (`e`, `v_c`, `v_esc`, `T`, `r_p`/`r_a`, `ε`, `h_spec`), and mass-independent acceleration with mass-dependent `F_g`.
- **Body selector & procedural visuals:** Earth (with rotatable meridian and Algeria marker), Mars, Jupiter, Saturn, and Sun (with explicit scale labels `"ليس بالمقياس"` / `"الأيقونة مكبّرة"`).
- **Earth-fixed reference frame & ground track:** live equirectangular ground track driven by the same simulation clock, exposing all three geostationary conditions and demonstrating why Algiers (`36°`) cannot hold a stationary satellite.
- **Kepler 3rd-law experiment (mission 4):** forced-light millimetre-paper `T² = f(r³)` plot with 2 primary moons (+ optional 3rd check moon), slope-to-mass conversion, and zero leakage of the hidden mass.
- **Prediction loop & run comparisons:** configuration-fingerprinted predictions with reason-first feedback and up to 5 saved ghost-path comparison runs.

Deferred ideas (not in this scope): 3D WebGL views, J2 oblateness, atmospheric drag, multi-body perturbations, impulsive `Δv` burns.
