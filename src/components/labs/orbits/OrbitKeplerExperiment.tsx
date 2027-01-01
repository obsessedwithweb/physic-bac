import { scaleLinear } from "d3-scale"
import { CalculatorIcon } from "lucide-react"
import { useMemo, useState } from "react"

import { massFromSlopeSI, slopeBetweenPoints } from "@/engine/measure/orbit-graphs"
import { UNKNOWN_PLANET_DATASET } from "@/engine/missions/orbits"
import { formatPlainNumber, parseNumber } from "@/engine/units"
import { cn } from "@/lib/utils"

interface OrbitKeplerExperimentProps {
  massInput: string
  onMassInputChange: (val: string) => void
  onSubmitGuess: () => void
  isDone: boolean
}

const W = 400
const H = 228
const M = { top: 22, right: 20, bottom: 42, left: 52 }

/**
 * Genuine Kepler 3rd-law experiment for the unknown-planet mission:
 * - Presents 2 measured moons (plus optional 3rd check moon)
 * - Plots (r³, T²) on forced-light millimetre exam paper (no chart library)
 * - Lets student select 2 points to read slope = ΔT²/Δr³ and compute M = 4π²/(G·slope)
 * - Zero leakage of the hidden central mass anywhere in the DOM, labels, or placeholders.
 */
export function OrbitKeplerExperiment({
  massInput,
  onMassInputChange,
  onSubmitGuess,
  isDone,
}: OrbitKeplerExperimentProps) {
  const ds = UNKNOWN_PLANET_DATASET
  const [showThird, setShowThird] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([
    ds.moons[0].id,
    ds.moons[1].id,
  ])
  const [slopeCalcMsg, setSlopeCalcMsg] = useState<string | null>(null)

  const visibleMoons = useMemo(
    () => (showThird ? ds.moons : ds.moons.filter((m) => m.primary)),
    [ds.moons, showThird]
  )

  const xScale = scaleLinear()
    .domain([0, ds.xMaxScaled])
    .range([M.left, W - M.right])
  const yScale = scaleLinear()
    .domain([0, ds.yMaxScaled])
    .range([H - M.bottom, M.top])

  const xTicks: number[] = []
  for (let x = 0; x <= ds.xMaxScaled + 1e-6; x += ds.xMajorStepScaled) {
    xTicks.push(Number(x.toFixed(2)))
  }
  const yTicks: number[] = []
  for (let y = 0; y <= ds.yMaxScaled + 1e-6; y += ds.yMajorStepScaled) {
    yTicks.push(Number(y.toFixed(2)))
  }

  const selectedPair = useMemo(() => {
    const picked = selectedIds
      .map((id) => visibleMoons.find((m) => m.id === id))
      .filter((x): x is (typeof visibleMoons)[number] => Boolean(x))
    return picked.length === 2 ? picked : null
  }, [selectedIds, visibleMoons])

  const measuredSlopeSI = useMemo(() => {
    if (!selectedPair) return null
    return slopeBetweenPoints(
      selectedPair[0].r3M3,
      selectedPair[0].t2S2,
      selectedPair[1].r3M3,
      selectedPair[1].t2S2
    )
  }, [selectedPair])

  function toggleMoon(id: string) {
    setSlopeCalcMsg(null)
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id)
      if (prev.length >= 2) return [prev[1], id]
      return [...prev, id]
    })
  }

  function applyMassFromSelectedSlope() {
    if (!measuredSlopeSI) {
      setSlopeCalcMsg("اختر نقطتين مختلفتين على البيان لحساب الميل.")
      return
    }
    const derivedMass = massFromSlopeSI(measuredSlopeSI)
    if (!derivedMass) return
    onMassInputChange(derivedMass.toExponential(2))
    setSlopeCalcMsg("تم حساب الكتلة من الميل المقروء باستخدام M = 4π²/(G × الميل).")
  }

  const parsedInput = parseNumber(massInput)

  return (
    <div
      data-testid="kepler-experiment"
      className="flex h-full min-h-0 flex-col gap-2 overflow-y-auto rounded-2xl border border-slate-700/80 bg-slate-900/95 p-2.5 text-slate-100"
    >
      <div className="grid min-h-0 gap-2.5 lg:grid-cols-[minmax(0,1.2fr)_minmax(240px,0.8fr)]">
        {/* Forced-light millimetre-paper T² = f(r³) plot */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-300 bg-exam-paper p-1.5">
          <svg
            data-testid="kepler-experiment-plot"
            className="plot block w-full max-w-[440px] select-none"
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label="بيان مربع الدور T² بدلالة مكعب نصف القطر r³ لأقمار الكوكب المجهول"
          >
            <rect x="0" y="0" width={W} height={H} fill="var(--exam-paper)" />

            {/* Minor grid */}
            <g stroke="var(--exam-grid-minor)" strokeWidth="0.6">
              {xTicks.flatMap((tx) => {
                const sub = ds.xMajorStepScaled / 5
                return [1, 2, 3, 4]
                  .map((k) => tx + k * sub)
                  .filter((v) => v < ds.xMaxScaled)
                  .map((v) => (
                    <line
                      key={`mx-${v}`}
                      x1={xScale(v)}
                      y1={M.top}
                      x2={xScale(v)}
                      y2={H - M.bottom}
                    />
                  ))
              })}
              {yTicks.flatMap((ty) => {
                const sub = ds.yMajorStepScaled / 5
                return [1, 2, 3, 4]
                  .map((k) => ty + k * sub)
                  .filter((v) => v < ds.yMaxScaled)
                  .map((v) => (
                    <line
                      key={`my-${v}`}
                      x1={M.left}
                      y1={yScale(v)}
                      x2={W - M.right}
                      y2={yScale(v)}
                    />
                  ))
              })}
            </g>

            {/* Major grid */}
            <g stroke="var(--exam-grid-major)" strokeWidth="1">
              {xTicks.map((tx) => (
                <line
                  key={`gx-${tx}`}
                  x1={xScale(tx)}
                  y1={M.top}
                  x2={xScale(tx)}
                  y2={H - M.bottom}
                />
              ))}
              {yTicks.map((ty) => (
                <line
                  key={`gy-${ty}`}
                  x1={M.left}
                  y1={yScale(ty)}
                  x2={W - M.right}
                  y2={yScale(ty)}
                />
              ))}
            </g>

            {/* Axes */}
            <g stroke="#1C1917" strokeWidth="1.6">
              <line
                x1={M.left}
                y1={H - M.bottom}
                x2={W - M.right + 6}
                y2={H - M.bottom}
              />
              <polygon
                points={`${W - M.right + 10},${H - M.bottom} ${W - M.right + 3},${H - M.bottom - 3.5} ${W - M.right + 3},${H - M.bottom + 3.5}`}
                fill="#1C1917"
              />
              <line x1={M.left} y1={H - M.bottom} x2={M.left} y2={M.top - 6} />
              <polygon
                points={`${M.left},${M.top - 10} ${M.left - 3.5},${M.top - 3} ${M.left + 3.5},${M.top - 3}`}
                fill="#1C1917"
              />
            </g>

            {/* Line through origin (Kepler's 3rd law) */}
            <line
              x1={xScale(0)}
              y1={yScale(0)}
              x2={xScale(ds.xMaxScaled * 0.92)}
              y2={yScale(
                (ds.exactSlopeSI * ds.xMaxScaled * 0.92 * ds.r3UnitScale) /
                  ds.t2UnitScale
              )}
              stroke="#1D4ED8"
              strokeWidth="2.2"
            />

            {/* Slope triangle when 2 points are selected */}
            {selectedPair && (
              <g>
                <line
                  x1={xScale(selectedPair[0].r3M3 / ds.r3UnitScale)}
                  y1={yScale(selectedPair[0].t2S2 / ds.t2UnitScale)}
                  x2={xScale(selectedPair[1].r3M3 / ds.r3UnitScale)}
                  y2={yScale(selectedPair[0].t2S2 / ds.t2UnitScale)}
                  stroke="#059669"
                  strokeWidth="1.8"
                  strokeDasharray="4 3"
                />
                <line
                  x1={xScale(selectedPair[1].r3M3 / ds.r3UnitScale)}
                  y1={yScale(selectedPair[0].t2S2 / ds.t2UnitScale)}
                  x2={xScale(selectedPair[1].r3M3 / ds.r3UnitScale)}
                  y2={yScale(selectedPair[1].t2S2 / ds.t2UnitScale)}
                  stroke="#DC2626"
                  strokeWidth="1.8"
                  strokeDasharray="4 3"
                />
              </g>
            )}

            {/* Interactive data points */}
            {visibleMoons.map((m) => {
              const px = xScale(m.r3M3 / ds.r3UnitScale)
              const py = yScale(m.t2S2 / ds.t2UnitScale)
              const selected = selectedIds.includes(m.id)
              return (
                <g
                  key={m.id}
                  onClick={() => toggleMoon(m.id)}
                  className="cursor-pointer"
                >
                  <circle cx={px} cy={py} r="14" fill="transparent" />
                  <circle
                    cx={px}
                    cy={py}
                    r={selected ? 6.5 : 5}
                    fill={selected ? "#4338CA" : "#0F172A"}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <text
                    x={px - 6}
                    y={py - 12}
                    direction="rtl"
                    fill="#1C1917"
                    stroke="#FDFCF9"
                    strokeWidth="3"
                    style={{ paintOrder: "stroke" }}
                    fontSize="10"
                    fontWeight="700"
                    textAnchor="end"
                  >
                    {m.nameAr}
                  </text>
                </g>
              )
            })}

            {/* Ticks & labels */}
            <g fill="#1C1917" fontSize="10">
              {xTicks.map((tx) => (
                <text
                  key={`tx-${tx}`}
                  x={xScale(tx)}
                  y={H - M.bottom + 14}
                  textAnchor="middle"
                >
                  {formatPlainNumber(tx, 2)}
                </text>
              ))}
              {yTicks.map((ty) => (
                <text
                  key={`ty-${ty}`}
                  x={M.left - 6}
                  y={yScale(ty) + 3.5}
                  textAnchor="end"
                >
                  {formatPlainNumber(ty, 2)}
                </text>
              ))}
              <text
                x={(M.left + W - M.right) / 2}
                y={H - 8}
                textAnchor="middle"
                fontWeight="700"
              >
                r³ (×10^{ds.r3UnitExp} m³)
              </text>
              <text x={M.left + 6} y={M.top - 4} textAnchor="start" fontWeight="700">
                T² (×10^{ds.t2UnitExp} s²)
              </text>
            </g>
          </svg>
        </div>

        {/* Measurements table + slope calculator + answer entry */}
        <div className="flex flex-col gap-2 text-xs sm:text-sm">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-white">قياسات أقمار الكوكب المجهول</h3>
            <button
              type="button"
              onClick={() => setShowThird((v) => !v)}
              className="rounded-lg border border-slate-700 bg-slate-800 px-2 py-1 text-xs font-semibold text-slate-200"
            >
              {showThird ? "إخفاء القمر 3" : "إضافة قمر 3 للتحقّق"}
            </button>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-700">
            <table className="w-full text-center text-xs tabular-nums">
              <thead className="bg-slate-800 text-slate-200">
                <tr>
                  <th className="px-2 py-1">القمر</th>
                  <th className="px-2 py-1" dir="ltr">
                    r (km)
                  </th>
                  <th className="px-2 py-1" dir="ltr">
                    T (h)
                  </th>
                  <th className="px-2 py-1" dir="ltr">
                    r³ (10^{ds.r3UnitExp})
                  </th>
                  <th className="px-2 py-1" dir="ltr">
                    T² (10^{ds.t2UnitExp})
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleMoons.map((m) => {
                  const selected = selectedIds.includes(m.id)
                  return (
                    <tr
                      key={m.id}
                      onClick={() => toggleMoon(m.id)}
                      className={cn(
                        "cursor-pointer border-t border-slate-800 transition-colors",
                        selected
                          ? "bg-sky-500/20 text-sky-100"
                          : "bg-slate-950/60 text-slate-300"
                      )}
                    >
                      <td className="px-2 py-1 font-bold">{m.nameAr}</td>
                      <td className="px-2 py-1" dir="ltr">
                        {formatPlainNumber(m.radiusM / 1000, 3)}
                      </td>
                      <td className="px-2 py-1" dir="ltr">
                        {formatPlainNumber(m.periodS / 3600, 3)}
                      </td>
                      <td className="px-2 py-1" dir="ltr">
                        {formatPlainNumber(m.r3M3 / ds.r3UnitScale, 3)}
                      </td>
                      <td className="px-2 py-1" dir="ltr">
                        {formatPlainNumber(m.t2S2 / ds.t2UnitScale, 3)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Slope readout from selected pair */}
          <div className="rounded-lg border border-slate-700/80 bg-slate-950/70 p-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-slate-200">الميل من النقطتين:</span>
              <span dir="ltr" className="font-bold text-emerald-300 tabular-nums">
                {measuredSlopeSI
                  ? `${formatPlainNumber(measuredSlopeSI, 3)} s²/m³`
                  : "—"}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              اضغط صفّين أو نقطتين على البيان لاختيارهما، ثم احسب الكتلة من الميل.
            </p>
            <button
              type="button"
              data-testid="compute-mass-from-slope-btn"
              onClick={applyMassFromSelectedSlope}
              className="mt-1.5 inline-flex min-h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-sky-400/50 bg-sky-500/20 px-2.5 py-1 text-xs font-bold text-sky-100"
            >
              <CalculatorIcon className="size-3.5 shrink-0" aria-hidden="true" />
              <span>استخدم الميل لحساب</span>
              <span dir="ltr" className="inline-block font-bold">
                M = 4π²/(G·a)
              </span>
            </button>
            {slopeCalcMsg && (
              <p className="mt-1 text-xs text-emerald-300">{slopeCalcMsg}</p>
            )}
          </div>

          {/* Student mass entry (no hidden answer in placeholder!) */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="unknown-mass-input" className="text-xs font-bold text-slate-200">
              كتلة الكوكب المستنتَجة (kg):
            </label>
            <div className="flex items-center gap-2">
              <input
                id="unknown-mass-input"
                type="text"
                inputMode="decimal"
                dir="ltr"
                placeholder="1.5e24"
                value={massInput}
                onChange={(e) => onMassInputChange(e.target.value)}
                className="min-h-9 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-sm text-slate-100"
              />
              <button
                type="button"
                data-testid="submit-unknown-mass-btn"
                onClick={onSubmitGuess}
                disabled={parsedInput === null && !isDone}
                className={cn(
                  "min-h-9 shrink-0 rounded-lg border px-3 text-xs font-bold",
                  isDone
                    ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                    : "border-sky-400 bg-sky-500 text-slate-950 disabled:opacity-50"
                )}
              >
                {isDone ? "صحيح" : "تحقّق"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
