# Verification: expected values and source errors

Values were recomputed from each exercise's given data, or from graph features read off the page images.
Page numbers are PDF page numbers of the named file. Re-read the inputs when you build an exercise.

## 1. Errors found in the sources

### Exam compilation (answers on PDF pages 25-49)
| Exercise | The source says | Correct | Why |
|---|---|---|---|
| E02 | `R1 = √3 N = 0,73 N` | 1.73 N | √3 = 1.73 |
| E09 | `F = 646 N` | 447 N | `G M m/(R+h)²` with the given data |
| E09 | does not fall because of a centrifugal force | gravity is the only force; it is in permanent fall | no centrifugal force in a Galilean frame |
| E11 | distance from 0.04 s to 0.08 s = 0.08 m | 0.008 m | area under `v(t)` |
| E13 | `k = 0.16` | 0.146 kg/s | `k = m a0 / v_l` |
| E17 (off scope) | `f = 2.16 N` | 0.56 N | sign slip in `m1 a` |
| E28 | geostationary from sense and period only | also equatorial plane | three conditions |
| E37 | `v0 = 10 m/s` | √10 = 3.16 m/s | the graph starts at `v² = 10` |
| E54 | `k = 3.84e-3` | 3.48e-3 kg/s | `k = (mg − Π)/v_l` |

### Problems in the exam statements or method
| Exercise | Problem | Handling |
|---|---|---|
| E45 | Jupiter's period printed as `314 j 11 h`, giving `r = 1.35e11 m`, inside Earth's orbit | use 11 years 314 days (`r = 7.78e11 m`) and say the print is wrong |
| E57 | applies the circular-orbit speed to apogee and perigee: 7.77 and 2.87 km/s | exact values 10.30 and 1.41 km/s; see chapter rule |
| E08 | total energy with `m g h` at 23,600 km | drop that question |

### Lessons and summaries
| File, page | Problem |
|---|---|
| ملخص شامل, p. 10 | writes `P⃗ = −m g⃗`, `Π⃗ = +ρVg⃗` for upward motion and `v⃗²`. Correct: `P⃗ = m g⃗`, `Π⃗ = −ρ_f V g⃗`, `f⃗ = −k v v⃗` |
| مفاهيم أساسية, p. 16 | figure shows 30°, text and calculation use 60° |
| مفاهيم أساسية, p. 8 | "a force" where it must be "a net force" |
| ملخص شامل, p. 6 | equal tensions stated without the ideal-string and ideal-pulley assumption |

This list is what was noticed in one pass, not a full audit. The engine tests are the audit: when a computed
value and a printed answer differ, a person decides, and the decision is recorded here.

## 2. Golden values for engine tests

Use `G = 6.67e-11`. Use the constants given in each exercise. Suggested relative tolerance 0.5 %;
graph readings get the band of PLAN 6.4.

| Test | Expected |
|---|---|
| E01 `T²/r³`; `T` at `r = 2.66e7 m` | 9.91e-14 s²/m³; 12.0 h |
| E03 `v`; `T` (Saturn) | 1.31e4 m/s; 3.75e8 s |
| E08 `a`; `v`; `T` | 0.444 m/s²; 3648 m/s; 14.35 h |
| E09 `h`; `v`; `F` | 35,827 km; 3071 m/s; 446.6 N |
| E11 `a`; `v0`; `a0`; `f` | 2.00 m/s²; 0.080 m/s; 3.35 m/s²; 0.135 N |
| E12 Sun mass from the graph | 1.97e30 kg |
| E13 `Π`; `k` | 0.0198 N; 0.146 kg/s |
| E19 `f`; stop time; distance | 44 N; 2.27 s; 5.68 m |
| E20 altitude | 671 km |
| E23 Phobos period | 7.65 h |
| E24 `α`; `a` with friction | 20.9°; −5.3 m/s² |
| E27 motor force | 1135 N |
| E30 `T²/r³`; Earth mass | 9.85e-14; 6.01e24 kg |
| E31 `F`; `f` | 5.77 N; 5.00 N |
| E32 speed at ground (vacuum); `Π` | 171.5 m/s; 1.80e-4 N |
| E33 `F`; `v`; `T` | 1004 N; 7455 m/s; 1.69 h |
| E37 `v0`; `v_B`; `f` | 3.16 m/s; 1.26 m/s; 1.2 N |
| E48 `a`; `f` | 4.69 m/s²; 0.94 N |
| E50 `v`; `T` | 3645 m/s; 14.36 h |
| E54 `a0`; `k` | 8.04 m/s²; 3.48e-3 kg/s |
| E58 `k`; `Π` (g = 10) | 0.020 kg/s; 0.14 N |
| E60 `G M` from `v² = f(1/r)` | 4.0e14 m³/s² |
| Theory example: `a`; `v_B`; `BC` | 4.0 m/s²; 2.37 m/s; 1.87 m |

## 3. Law tests
- No friction: `E_c + E_pp` constant.
- `k → 0` and buoyancy off: falling model equals free fall.
- Quadratic drag, `v0 = 0`: matches `v_l tanh(g' t / v_l)`.
- Body thrown up with drag: drag points down while rising, up while falling.
- Incline with `f ≥ m g sin α` and `v = 0`: body stays at rest.
- Ellipse: `r_p v_p = r_a v_a`; equal times sweep equal areas.
