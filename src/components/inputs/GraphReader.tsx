import { scaleLinear } from "d3-scale"
import { useState, type KeyboardEvent, type PointerEvent } from "react"

import { formatPlainNumber } from "@/engine/units"

export interface GraphPoint {
  x: number
  y: number
}

interface GraphReaderProps {
  /** Curve points in data coordinates */
  points: GraphPoint[]
  xMax: number
  yMax: number
  xMajorStep: number
  yMajorStep: number
  /** Snap step (defaults to half a major division / 2.5 small squares) */
  snapX?: number
  snapY?: number
  xLabel: string
  yLabel: string
  xUnit: string
  yUnit: string
  /** Controlled confirmed state — coordinates remain hidden until confirmed (Amendment B). */
  confirmed?: boolean
  onChangePoint?: (pt: GraphPoint) => void
  initialPoint?: GraphPoint
}

const W = 360
const H = 216
const M = { top: 20, right: 20, bottom: 40, left: 46 }

function snapTo(val: number, step: number, min: number, max: number) {
  const snapped = Math.round(val / step) * step
  return Math.max(min, Math.min(max, Number(snapped.toFixed(4))))
}

/**
 * Forced-light millimetre-paper graph reader with grid-snapping crosshair.
 * Amendment B: Does NOT display numeric coordinates while dragging — only the dashed
 * guide lines appear until the student confirms their reading.
 */
export function GraphReader({
  points,
  xMax,
  yMax,
  xMajorStep,
  yMajorStep,
  snapX,
  snapY,
  xLabel,
  yLabel,
  xUnit,
  yUnit,
  confirmed = false,
  onChangePoint,
  initialPoint,
}: GraphReaderProps) {
  const stepX = snapX ?? xMajorStep / 5
  const stepY = snapY ?? yMajorStep / 5

  const [cursor, setCursor] = useState<GraphPoint>(
    initialPoint ?? {
      x: snapTo(xMax * 0.4, stepX, 0, xMax),
      y: snapTo(yMax * 0.5, stepY, 0, yMax),
    }
  )
  const [dragging, setDragging] = useState(false)

  const xScale = scaleLinear()
    .domain([0, xMax])
    .range([M.left, W - M.right])
  const yScale = scaleLinear()
    .domain([0, yMax])
    .range([H - M.bottom, M.top])

  const xTicks: number[] = []
  for (let x = 0; x <= xMax + 1e-6; x += xMajorStep)
    xTicks.push(Number(x.toFixed(2)))
  const yTicks: number[] = []
  for (let y = 0; y <= yMax + 1e-6; y += yMajorStep)
    yTicks.push(Number(y.toFixed(2)))

  const pathD = points
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"} ${xScale(pt.x).toFixed(1)} ${yScale(pt.y).toFixed(1)}`
    )
    .join(" ")

  function updateFromClient(e: PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const svgX = ((e.clientX - rect.left) / rect.width) * W
    const svgY = ((e.clientY - rect.top) / rect.height) * H
    const next = {
      x: snapTo(xScale.invert(svgX), stepX, 0, xMax),
      y: snapTo(yScale.invert(svgY), stepY, 0, yMax),
    }
    setCursor(next)
    onChangePoint?.(next)
  }

  function handlePointerDown(e: PointerEvent<SVGSVGElement>) {
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
    updateFromClient(e)
  }

  function handlePointerMove(e: PointerEvent<SVGSVGElement>) {
    if (!dragging) return
    updateFromClient(e)
  }

  function handlePointerUp(e: PointerEvent<SVGSVGElement>) {
    if (dragging) {
      e.currentTarget.releasePointerCapture(e.pointerId)
      setDragging(false)
    }
  }

  function handleKeyDown(e: KeyboardEvent<SVGGElement>) {
    const mult = e.shiftKey ? 5 : 1
    let dx = 0
    let dy = 0
    if (e.key === "ArrowRight") dx = stepX * mult
    else if (e.key === "ArrowLeft") dx = -stepX * mult
    else if (e.key === "ArrowUp") dy = stepY * mult
    else if (e.key === "ArrowDown") dy = -stepY * mult
    else return
    e.preventDefault()
    const next = {
      x: snapTo(cursor.x + dx, stepX, 0, xMax),
      y: snapTo(cursor.y + dy, stepY, 0, yMax),
    }
    setCursor(next)
    onChangePoint?.(next)
  }

  const cx = xScale(cursor.x)
  const cy = yScale(cursor.y)

  return (
    <div className="flex h-full max-h-full w-full flex-col items-center justify-center gap-1.5">
      <svg
        data-testid="graph-reader-svg"
        className="plot block max-h-full w-auto max-w-full touch-none rounded-lg border border-slate-300 bg-exam-paper select-none"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="قارئ البيان: اسحب المؤشر لقراءة نقطة على الورق المليمتري"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <rect x="0" y="0" width={W} height={H} fill="var(--exam-paper)" />

        {/* Minor grid */}
        <g stroke="var(--exam-grid-minor)" strokeWidth="0.65">
          {xTicks.flatMap((tx) => {
            const sub = xMajorStep / 5
            return [1, 2, 3, 4]
              .map((k) => tx + k * sub)
              .filter((v) => v < xMax)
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
            const sub = yMajorStep / 5
            return [1, 2, 3, 4]
              .map((k) => ty + k * sub)
              .filter((v) => v < yMax)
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
            x2={W - M.right + 8}
            y2={H - M.bottom}
          />
          <polygon
            points={`${W - M.right + 12},${H - M.bottom} ${W - M.right + 4},${H - M.bottom - 4} ${W - M.right + 4},${H - M.bottom + 4}`}
            fill="#1C1917"
          />
          <line x1={M.left} y1={H - M.bottom} x2={M.left} y2={M.top - 8} />
          <polygon
            points={`${M.left},${M.top - 12} ${M.left - 4},${M.top - 4} ${M.left + 4},${M.top - 4}`}
            fill="#1C1917"
          />
        </g>

        {/* Curve */}
        <path
          d={pathD}
          fill="none"
          stroke="#1D4ED8"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* Ticks & axis labels */}
        <g
          fill="#1C1917"
          fontSize="10.5"
          fontFamily="IBM Plex Sans Arabic, sans-serif"
        >
          {xTicks.map((tx) => (
            <text
              key={`tx-${tx}`}
              x={xScale(tx)}
              y={H - M.bottom + 15}
              textAnchor="middle"
            >
              {formatPlainNumber(tx, 2)}
            </text>
          ))}
          {yTicks.map((ty) => (
            <text
              key={`ty-${ty}`}
              x={M.left - 7}
              y={yScale(ty) + 4}
              textAnchor="end"
            >
              {formatPlainNumber(ty, 2)}
            </text>
          ))}
          <text
            x={(M.left + W - M.right) / 2}
            y={H - 8}
            textAnchor="middle"
            fontWeight="600"
          >
            {xLabel} ({xUnit})
          </text>
          <text
            x={M.left + 6}
            y={M.top + 4}
            textAnchor="start"
            fontWeight="600"
          >
            {yLabel} ({yUnit})
          </text>
        </g>

        {/* Dashed snapping guide lines (NO coordinates shown before confirm!) */}
        <line
          x1={cx}
          y1={cy}
          x2={cx}
          y2={H - M.bottom}
          stroke="#4338CA"
          strokeWidth="1.6"
          strokeDasharray="4 3"
        />
        <line
          x1={M.left}
          y1={cy}
          x2={cx}
          y2={cy}
          stroke="#4338CA"
          strokeWidth="1.6"
          strokeDasharray="4 3"
        />

        {/* Axis ticks highlight (visual only, no numeric popup while dragging) */}
        <circle cx={cx} cy={H - M.bottom} r="3.5" fill="#4338CA" />
        <circle cx={M.left} cy={cy} r="3.5" fill="#4338CA" />

        {/* Draggable & keyboard-accessible crosshair handle */}
        <g
          data-testid="graph-reader-handle"
          role="slider"
          tabIndex={0}
          aria-label="مؤشر قراءة النقطة على البيان"
          aria-valuetext={
            confirmed
              ? `${xLabel} = ${formatPlainNumber(cursor.x, 3)} ${xUnit}, ${yLabel} = ${formatPlainNumber(cursor.y, 3)} ${yUnit}`
              : "اسحب لتحديد النقطة ثم أكّد القراءة"
          }
          onKeyDown={handleKeyDown}
          className="cursor-grab focus:outline-none active:cursor-grabbing"
        >
          <circle cx={cx} cy={cy} r="22" fill="transparent" />
          <circle cx={cx} cy={cy} r="9" fill="#4338CA" opacity="0.2" />
          <circle
            cx={cx}
            cy={cy}
            r="5.5"
            fill="#4338CA"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
        </g>

        {/* Reveal exact snapped coordinates ONLY after confirm */}
        {confirmed && (
          <g data-testid="graph-reader-confirmed-coords">
            <rect
              x={Math.min(W - M.right - 116, Math.max(M.left + 4, cx + 10))}
              y={Math.max(M.top + 2, cy - 34)}
              width="112"
              height="26"
              rx="6"
              fill="#0F172A"
            />
            <text
              x={Math.min(W - M.right - 60, Math.max(M.left + 60, cx + 66))}
              y={Math.max(M.top + 19, cy - 17)}
              fill="#FFFFFF"
              fontSize="10.5"
              fontWeight="600"
              textAnchor="middle"
              fontFamily="IBM Plex Sans Arabic, sans-serif"
            >
              ({formatPlainNumber(cursor.x, 3)} ;{" "}
              {formatPlainNumber(cursor.y, 3)})
            </text>
          </g>
        )}
      </svg>
    </div>
  )
}
