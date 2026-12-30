import { scaleLinear } from "d3-scale"
import { useState, type PointerEvent } from "react"

import type { SceneRef } from "@/engine/diagnose"
import { aOfVSeries, type ExamGraphScale } from "@/engine/measure/graph"
import {
  VerticalMotion,
  type VerticalMotionParams,
} from "@/engine/physics/vertical-motion"
import { formatPlainNumber } from "@/engine/units"

interface ExamPlotProps {
  params: VerticalMotionParams
  ghostParams?: VerticalMotionParams | null
  graph: ExamGraphScale
  highlights: SceneRef[]
  showEquationLine?: boolean
}

const WIDTH = 380
const HEIGHT = 235
const MARGIN = { top: 20, right: 24, bottom: 42, left: 46 }

export function ExamPlot({
  params,
  ghostParams = null,
  graph,
  highlights,
  showEquationLine = true,
}: ExamPlotProps) {
  const [cursorV, setCursorV] = useState<number | null>(null)
  const isHL = (ref: SceneRef) => highlights.includes(ref)

  const innerW = WIDTH - MARGIN.left - MARGIN.right
  const innerH = HEIGHT - MARGIN.top - MARGIN.bottom

  const xMax = Math.max(
    graph.xMax,
    ghostParams ? VerticalMotion.derive(ghostParams).v_lim.value * 1.1 : 0
  )
  const yMax = Math.max(graph.yMax, ghostParams ? ghostParams.g * 1.1 : 0)

  const xScale = scaleLinear()
    .domain([0, xMax])
    .range([MARGIN.left, WIDTH - MARGIN.right])
  const yScale = scaleLinear()
    .domain([0, yMax])
    .range([HEIGHT - MARGIN.bottom, MARGIN.top])

  const series = aOfVSeries(params, 2)
  const ghostSeries = ghostParams ? aOfVSeries(ghostParams, 2) : null
  const derived = VerticalMotion.derive(params)
  const vLim = derived.v_lim.value
  const gVal = derived.g_prime.value

  const xTicks: number[] = []
  for (let x = 0; x <= xMax + 1e-6; x += graph.xMajorStep) {
    xTicks.push(Number(x.toFixed(2)))
  }
  const yTicks: number[] = []
  for (let y = 0; y <= yMax + 1e-6; y += graph.yMajorStep) {
    yTicks.push(Number(y.toFixed(2)))
  }

  function handlePointer(e: PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const svgX = ((e.clientX - rect.left) / rect.width) * WIDTH
    const v = xScale.invert(svgX)
    if (v >= 0 && v <= xMax) {
      setCursorV(Math.min(vLim, Math.max(0, v)))
    }
  }

  const cursorA =
    cursorV !== null ? Math.max(0, gVal + derived.A.value * cursorV) : null

  return (
    <div className="rounded-md border border-border bg-exam-paper p-2">
      <svg
        className="plot mx-auto block h-auto w-full touch-none"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="منحنى التسارع بدلالة السرعة a يساوي f(v)"
        onPointerMove={handlePointer}
        onPointerDown={handlePointer}
        onPointerLeave={() => setCursorV(null)}
      >
        <rect
          x="0"
          y="0"
          width={WIDTH}
          height={HEIGHT}
          fill="var(--exam-paper)"
        />

        {/* Minor millimetre grid */}
        <g stroke="var(--exam-grid-minor)" strokeWidth="0.7">
          {xTicks.flatMap((tx) => {
            const sub = graph.xMajorStep / 5
            return [1, 2, 3, 4]
              .map((k) => tx + k * sub)
              .filter((v) => v < xMax)
              .map((v) => (
                <line
                  key={`mx-${v}`}
                  x1={xScale(v)}
                  y1={MARGIN.top}
                  x2={xScale(v)}
                  y2={HEIGHT - MARGIN.bottom}
                />
              ))
          })}
          {yTicks.flatMap((ty) => {
            const sub = graph.yMajorStep / 5
            return [1, 2, 3, 4]
              .map((k) => ty + k * sub)
              .filter((v) => v < yMax)
              .map((v) => (
                <line
                  key={`my-${v}`}
                  x1={MARGIN.left}
                  y1={yScale(v)}
                  x2={WIDTH - MARGIN.right}
                  y2={yScale(v)}
                />
              ))
          })}
        </g>

        {/* Major grid */}
        <g stroke="var(--exam-grid-major)" strokeWidth="1.05">
          {xTicks.map((tx) => (
            <line
              key={`gx-${tx}`}
              x1={xScale(tx)}
              y1={MARGIN.top}
              x2={xScale(tx)}
              y2={HEIGHT - MARGIN.bottom}
            />
          ))}
          {yTicks.map((ty) => (
            <line
              key={`gy-${ty}`}
              x1={MARGIN.left}
              y1={yScale(ty)}
              x2={WIDTH - MARGIN.right}
              y2={yScale(ty)}
            />
          ))}
        </g>

        {/* Axes */}
        <g stroke="#1c1917" strokeWidth="1.6">
          <line
            x1={MARGIN.left}
            y1={HEIGHT - MARGIN.bottom}
            x2={WIDTH - MARGIN.right + 10}
            y2={HEIGHT - MARGIN.bottom}
          />
          <polygon
            points={`${WIDTH - MARGIN.right + 14},${HEIGHT - MARGIN.bottom} ${WIDTH - MARGIN.right + 5},${HEIGHT - MARGIN.bottom - 4} ${WIDTH - MARGIN.right + 5},${HEIGHT - MARGIN.bottom + 4}`}
            fill="#1c1917"
          />
          <line
            x1={MARGIN.left}
            y1={HEIGHT - MARGIN.bottom}
            x2={MARGIN.left}
            y2={MARGIN.top - 8}
          />
          <polygon
            points={`${MARGIN.left},${MARGIN.top - 12} ${MARGIN.left - 4},${MARGIN.top - 3} ${MARGIN.left + 4},${MARGIN.top - 3}`}
            fill="#1c1917"
          />
        </g>

        {/* Ticks and labels */}
        <g
          fill="#1c1917"
          fontSize="11"
          fontFamily="IBM Plex Sans Arabic, sans-serif"
        >
          {xTicks.map((tx) => (
            <text
              key={`tx-${tx}`}
              x={xScale(tx)}
              y={HEIGHT - MARGIN.bottom + 16}
              textAnchor="middle"
            >
              {tx}
            </text>
          ))}
          {yTicks.map((ty) => (
            <text
              key={`ty-${ty}`}
              x={MARGIN.left - 8}
              y={yScale(ty) + 4}
              textAnchor="end"
            >
              {ty}
            </text>
          ))}
          <text
            x={MARGIN.left + innerW / 2}
            y={HEIGHT - 8}
            textAnchor="middle"
            fontWeight="600"
          >
            v (m/s)
          </text>
          <text
            x={MARGIN.left + 6}
            y={MARGIN.top + 4}
            textAnchor="start"
            fontWeight="600"
          >
            a (m/s²)
          </text>
        </g>

        {/* Ghost curve from canonical/previous k */}
        {ghostSeries && ghostSeries.length >= 2 && (
          <line
            data-testid="ghost-line"
            x1={xScale(ghostSeries[0].x)}
            y1={yScale(ghostSeries[0].y)}
            x2={xScale(ghostSeries[ghostSeries.length - 1].x)}
            y2={yScale(ghostSeries[ghostSeries.length - 1].y)}
            stroke="#78716c"
            strokeWidth="2"
            strokeDasharray="6 4"
            opacity="0.7"
          />
        )}

        {/* Active a = f(v) line */}
        {showEquationLine && series.length >= 2 && (
          <line
            data-testid="active-line"
            x1={xScale(series[0].x)}
            y1={yScale(series[0].y)}
            x2={xScale(series[series.length - 1].x)}
            y2={yScale(series[series.length - 1].y)}
            stroke={
              isHL("graph-slope") || isHL("graph-line") ? "#3730a3" : "#1d4ed8"
            }
            strokeWidth={isHL("graph-slope") || isHL("graph-line") ? 3.5 : 2.6}
          />
        )}

        {/* Highlight intercept (0, g) */}
        {isHL("graph-intercept") && (
          <g>
            <circle
              cx={xScale(0)}
              cy={yScale(gVal)}
              r="7"
              fill="none"
              stroke="#b91c1c"
              strokeWidth="2.4"
            />
            <circle cx={xScale(0)} cy={yScale(gVal)} r="3.5" fill="#b91c1c" />
          </g>
        )}

        {/* Highlight root (v_lim, 0) */}
        {isHL("graph-root") && (
          <g>
            <circle
              cx={xScale(vLim)}
              cy={yScale(0)}
              r="7"
              fill="none"
              stroke="#15803d"
              strokeWidth="2.4"
            />
            <circle cx={xScale(vLim)} cy={yScale(0)} r="3.5" fill="#15803d" />
          </g>
        )}

        {/* Interactive point reader */}
        {cursorV !== null && cursorA !== null && (
          <g>
            <line
              x1={xScale(cursorV)}
              y1={yScale(cursorA)}
              x2={xScale(cursorV)}
              y2={yScale(0)}
              stroke="#4f46e5"
              strokeDasharray="3 3"
              strokeWidth="1.2"
            />
            <line
              x1={MARGIN.left}
              y1={yScale(cursorA)}
              x2={xScale(cursorV)}
              y2={yScale(cursorA)}
              stroke="#4f46e5"
              strokeDasharray="3 3"
              strokeWidth="1.2"
            />
            <circle
              cx={xScale(cursorV)}
              cy={yScale(cursorA)}
              r="4"
              fill="#4f46e5"
            />
            <rect
              x={Math.min(WIDTH - MARGIN.right - 98, xScale(cursorV) + 8)}
              y={Math.max(MARGIN.top, yScale(cursorA) - 34)}
              width="94"
              height="28"
              rx="4"
              fill="#1c1917"
            />
            <text
              x={Math.min(WIDTH - MARGIN.right - 51, xScale(cursorV) + 55)}
              y={Math.max(MARGIN.top + 18, yScale(cursorA) - 16)}
              fill="#fafaf9"
              fontSize="10"
              textAnchor="middle"
              fontFamily="IBM Plex Sans Arabic, sans-serif"
            >
              ({formatPlainNumber(cursorV, 3)} ; {formatPlainNumber(cursorA, 3)}
              )
            </text>
          </g>
        )}

        {/* Unused variable guard */}
        <title>{`a = f(v) — السلم: ${graph.xMajorStep} m/s و ${graph.yMajorStep} m/s²`}</title>
      </svg>

      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-exam-ink">
        <span className="tabular-nums">
          السلم: أفقي{" "}
          <span dir="ltr" className="inline-block">
            {graph.xMajorStep} m/s
          </span>{" "}
          · عمودي{" "}
          <span dir="ltr" className="inline-block">
            {graph.yMajorStep} m/s²
          </span>
        </span>
        {innerH > 0 && (
          <span className="text-stone-600">اضغط على البيان لقراءة نقطة</span>
        )}
      </div>
    </div>
  )
}
