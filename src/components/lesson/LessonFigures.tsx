import { scaleLinear } from "d3-scale"
import { useMemo } from "react"

import { generateE10 } from "@/engine/generate/e10"
import { aOfVSeries, vOfTSeries } from "@/engine/measure/graph"
import {
  VerticalMotion,
  type VerticalMotionParams,
} from "@/engine/physics/vertical-motion"
import { formatPlainNumber } from "@/engine/units"

export function MiniCurveSvg({
  kind,
  selected,
}: {
  kind: "linear" | "asym" | "down" | "flat"
  selected: boolean
}) {
  const path =
    kind === "linear"
      ? "M 10 46 L 86 10"
      : kind === "asym"
        ? "M 10 46 Q 28 16 86 14"
        : kind === "flat"
          ? "M 10 28 L 86 28"
          : "M 10 14 Q 36 32 86 44"
  return (
    <svg
      className="plot block h-auto w-full max-w-[96px]"
      viewBox="0 0 96 54"
      aria-hidden="true"
    >
      <rect
        x="0"
        y="0"
        width="96"
        height="54"
        rx="6"
        fill="var(--exam-paper)"
      />
      <line
        x1="10"
        y1="46"
        x2="88"
        y2="46"
        stroke="#64748B"
        strokeWidth="1.5"
      />
      <line x1="10" y1="46" x2="10" y2="8" stroke="#64748B" strokeWidth="1.5" />
      {kind === "asym" && (
        <line
          x1="10"
          y1="14"
          x2="86"
          y2="14"
          stroke="#94A3B8"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
      )}
      <path
        d={path}
        fill="none"
        stroke={selected ? "#4338CA" : "#15803D"}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function ParachutistSvg({
  pLen = 46,
  fLen = 28,
  showF = true,
}: {
  pLen?: number
  fLen?: number
  showF?: boolean
}) {
  return (
    <svg
      className="stage block max-h-full w-auto max-w-full"
      viewBox="0 0 150 175"
      role="img"
      aria-label="رسم المظلي مع شعاعي الثقل والاحتكاك"
    >
      <rect
        x="0"
        y="0"
        width="150"
        height="175"
        rx="10"
        fill="var(--exam-paper)"
      />
      <line
        x1="22"
        y1="18"
        x2="22"
        y2="154"
        stroke="#334155"
        strokeWidth="1.5"
      />
      <polygon points="22,160 17,150 27,150" fill="#334155" />
      <text
        x="15"
        y="155"
        fill="#334155"
        fontSize="11"
        fontWeight="600"
        textAnchor="end"
      >
        z
      </text>

      <g transform="translate(86, 84)">
        <path
          d="M -30 -28 A 30 24 0 0 1 30 -28 Z"
          fill="#E2E8F0"
          stroke="#1E293B"
          strokeWidth="1.7"
        />
        <line
          x1="-24"
          y1="-28"
          x2="-4"
          y2="-4"
          stroke="#475569"
          strokeWidth="1.2"
        />
        <line
          x1="0"
          y1="-28"
          x2="0"
          y2="-4"
          stroke="#475569"
          strokeWidth="1.2"
        />
        <line
          x1="24"
          y1="-28"
          x2="4"
          y2="-4"
          stroke="#475569"
          strokeWidth="1.2"
        />
        <circle cx="0" cy="0" r="7.5" fill="#0F172A" />

        {/* P down */}
        <line
          x1="0"
          y1="0"
          x2="0"
          y2={pLen}
          stroke="#B91C1C"
          strokeWidth="3.2"
        />
        <polygon
          points={`0,${pLen + 7} -5.5,${pLen - 3} 5.5,${pLen - 3}`}
          fill="#B91C1C"
        />
        <text
          x="11"
          y={pLen + 2}
          fill="#B91C1C"
          stroke="var(--exam-paper)"
          strokeWidth="4"
          strokeLinejoin="round"
          style={{ paintOrder: "stroke" }}
          fontSize="13"
          fontWeight="700"
        >
          P
        </text>

        {/* f up */}
        {showF && fLen > 4 && (
          <g>
            <line
              x1="-2"
              y1="0"
              x2="-2"
              y2={-fLen}
              stroke="#C2410C"
              strokeWidth="3.2"
            />
            <polygon
              points={`-2,${-fLen - 7} -7.5,${-fLen + 3} 3.5,${-fLen + 3}`}
              fill="#C2410C"
            />
            <text
              x="-13"
              y={-fLen + 4}
              fill="#C2410C"
              stroke="var(--exam-paper)"
              strokeWidth="4"
              strokeLinejoin="round"
              style={{ paintOrder: "stroke" }}
              fontSize="13"
              fontWeight="700"
              textAnchor="end"
            >
              f
            </text>
          </g>
        )}
      </g>
    </svg>
  )
}

export function VTPlotSvg({ k = 80 }: { k?: number }) {
  const baseParams = useMemo(() => ({ ...generateE10(0).params, k }), [k])
  const derived = useMemo(() => VerticalMotion.derive(baseParams), [baseParams])
  const vLim = derived.v_lim.value
  const tMax = 8
  const series = useMemo(() => vOfTSeries(baseParams, tMax, 40), [baseParams])

  const xScale = scaleLinear().domain([0, tMax]).range([34, 240])
  const yMax = Math.max(22, Math.ceil((vLim * 1.15) / 5) * 5)
  const yScale = scaleLinear().domain([0, yMax]).range([140, 20])

  const pathD = series
    .map(
      (pt, idx) =>
        `${idx === 0 ? "M" : "L"} ${xScale(pt.x).toFixed(1)} ${yScale(pt.y).toFixed(1)}`
    )
    .join(" ")

  return (
    <svg
      className="plot block max-h-full w-auto max-w-full"
      viewBox="0 0 260 175"
      role="img"
      aria-label="منحنى السرعة بدلالة الزمن مع السرعة الحدية"
    >
      <rect
        x="0"
        y="0"
        width="260"
        height="175"
        rx="10"
        fill="var(--exam-paper)"
      />
      {[5, 10, 15, 20]
        .filter((v) => v <= yMax)
        .map((v) => (
          <line
            key={`gy-${v}`}
            x1="34"
            y1={yScale(v)}
            x2="240"
            y2={yScale(v)}
            stroke="var(--exam-grid-minor)"
            strokeWidth="1"
          />
        ))}
      <line
        x1="34"
        y1="140"
        x2="246"
        y2="140"
        stroke="#1E293B"
        strokeWidth="1.6"
      />
      <polygon points="250,140 242,136 242,144" fill="#1E293B" />
      <line
        x1="34"
        y1="140"
        x2="34"
        y2="16"
        stroke="#1E293B"
        strokeWidth="1.6"
      />
      <polygon points="34,12 30,20 38,20" fill="#1E293B" />
      <line
        x1="34"
        y1={yScale(vLim)}
        x2="240"
        y2={yScale(vLim)}
        stroke="#0F766E"
        strokeWidth="1.4"
        strokeDasharray="4 3"
      />
      <text
        x="238"
        y={yScale(vLim) - 6}
        fill="#0F766E"
        fontSize="11"
        fontWeight="700"
        textAnchor="end"
      >
        v
        <tspan dy="2.5" fontSize="8.5">
          ℓ
        </tspan>
        <tspan dy="-2.5"> = {formatPlainNumber(vLim, 3)}</tspan>
      </text>
      <path
        d={pathD}
        fill="none"
        stroke="#15803D"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <text
        x="137"
        y="162"
        fill="#334155"
        fontSize="11"
        fontWeight="600"
        textAnchor="middle"
      >
        t (s)
      </text>
      <text
        x="42"
        y="26"
        fill="#334155"
        fontSize="11"
        fontWeight="600"
        textAnchor="start"
      >
        v (m/s)
      </text>
      <text x="28" y="144" fill="#334155" fontSize="10" textAnchor="end">
        0
      </text>
      <text x="240" y="153" fill="#334155" fontSize="10" textAnchor="end">
        8
      </text>
    </svg>
  )
}

export function AVPlotSvg({ k = 80, seed = 0 }: { k?: number; seed?: number }) {
  const variant = useMemo(() => generateE10(seed), [seed])
  const params = useMemo(() => ({ ...variant.params, k }), [variant.params, k])
  const series = useMemo(() => aOfVSeries(params, 2), [params])
  const xMax = Math.max(
    variant.graph.xMax,
    Math.ceil((VerticalMotion.derive(params).v_lim.value + 2) / 5) * 5
  )
  const yMax = variant.graph.yMax

  const xScale = scaleLinear().domain([0, xMax]).range([36, 326])
  const yScale = scaleLinear().domain([0, yMax]).range([156, 16])

  const xTicks = Array.from(
    { length: Math.floor(xMax / 5) + 1 },
    (_, i) => i * 5
  )
  const yTicks = [0, 2, 4, 6, 8, 10, 12].filter((y) => y <= yMax)

  return (
    <svg
      className="plot block max-h-full w-auto max-w-full"
      viewBox="0 0 344 190"
      role="img"
      aria-label="بيان التسارع بدلالة السرعة على ورق مليمتري"
    >
      <rect
        x="0"
        y="0"
        width="344"
        height="190"
        rx="6"
        fill="var(--exam-paper)"
      />
      <g stroke="var(--exam-grid-minor)" strokeWidth="0.65">
        {Array.from({ length: xMax }, (_, i) => i + 1).map((v) => (
          <line
            key={`mx-${v}`}
            x1={xScale(v)}
            y1={16}
            x2={xScale(v)}
            y2={156}
          />
        ))}
        {Array.from({ length: Math.floor(yMax / 0.4) }, (_, i) => (i + 1) * 0.4)
          .filter((y) => y < yMax)
          .map((y) => (
            <line
              key={`my-${y.toFixed(1)}`}
              x1={36}
              y1={yScale(y)}
              x2={326}
              y2={yScale(y)}
            />
          ))}
      </g>
      <g stroke="var(--exam-grid-major)" strokeWidth="1">
        {xTicks.map((x) => (
          <line
            key={`gx-${x}`}
            x1={xScale(x)}
            y1={16}
            x2={xScale(x)}
            y2={156}
          />
        ))}
        {yTicks.map((y) => (
          <line
            key={`gy-${y}`}
            x1={36}
            y1={yScale(y)}
            x2={326}
            y2={yScale(y)}
          />
        ))}
      </g>
      <line
        x1={36}
        y1={156}
        x2={332}
        y2={156}
        stroke="#1C1917"
        strokeWidth="1.6"
      />
      <polygon points="336,156 328,152 328,160" fill="#1C1917" />
      <line
        x1={36}
        y1={156}
        x2={36}
        y2={12}
        stroke="#1C1917"
        strokeWidth="1.6"
      />
      <polygon points="36,8 32,16 40,16" fill="#1C1917" />
      <line
        x1={xScale(series[0].x)}
        y1={yScale(series[0].y)}
        x2={xScale(series[series.length - 1].x)}
        y2={yScale(series[series.length - 1].y)}
        stroke="#1D4ED8"
        strokeWidth="2.8"
      />
      <g
        fill="#1C1917"
        fontSize="10.5"
        fontFamily="IBM Plex Sans Arabic, sans-serif"
      >
        {xTicks.map((x) => (
          <text key={`tx-${x}`} x={xScale(x)} y={170} textAnchor="middle">
            {x}
          </text>
        ))}
        {yTicks.map((y) => (
          <text key={`ty-${y}`} x={30} y={yScale(y) + 4} textAnchor="end">
            {y}
          </text>
        ))}
        <text x={181} y={184} textAnchor="middle" fontWeight="600">
          v (m/s)
        </text>
        <text x={42} y={24} textAnchor="start" fontWeight="600">
          a (m/s²)
        </text>
      </g>
    </svg>
  )
}

export function BuoyancySphereSvg({
  submersion = 1,
  showBuoyancy = true,
}: {
  submersion?: number
  showBuoyancy?: boolean
}) {
  const clamped = Math.min(1, Math.max(0, submersion))
  const liquidTop = 86
  const sphereY = 58 + clamped * 68
  const pLen = 42
  const piLen = showBuoyancy ? Math.round(clamped * 32) : 0

  return (
    <svg
      className="stage block max-h-full w-auto max-w-full"
      viewBox="0 0 220 185"
      role="img"
      aria-label="كرة تغمر في سائل مع شعاعي الثقل ودافعة أرخميدس"
    >
      <rect
        x="0"
        y="0"
        width="220"
        height="185"
        rx="10"
        fill="var(--exam-paper)"
      />
      {/* Beaker liquid */}
      <rect
        x="46"
        y={liquidTop}
        width="128"
        height="80"
        rx="4"
        fill="#DBEAFE"
        opacity="0.8"
      />
      <line
        x1="46"
        y1={liquidTop}
        x2="174"
        y2={liquidTop}
        stroke="#2563EB"
        strokeWidth="1.8"
      />
      {/* Beaker glass outline */}
      <path
        d="M 46 42 L 46 164 Q 46 168 50 168 L 170 168 Q 174 168 174 164 L 174 42"
        fill="none"
        stroke="#334155"
        strokeWidth="2.4"
      />
      {/* Sphere */}
      <circle
        cx="110"
        cy={sphereY}
        r="18"
        fill="#1E293B"
        stroke="#0F172A"
        strokeWidth="1.6"
      />
      {/* Weight P down */}
      <line
        x1="110"
        y1={sphereY}
        x2="110"
        y2={sphereY + pLen}
        stroke="#B91C1C"
        strokeWidth="3.2"
      />
      <polygon
        points={`110,${sphereY + pLen + 7} 104.5,${sphereY + pLen - 3} 115.5,${sphereY + pLen - 3}`}
        fill="#B91C1C"
      />
      <text
        x="120"
        y={sphereY + pLen + 2}
        fill="#B91C1C"
        stroke="var(--exam-paper)"
        strokeWidth="4"
        strokeLinejoin="round"
        style={{ paintOrder: "stroke" }}
        fontSize="13"
        fontWeight="700"
      >
        P
      </text>
      {/* Buoyancy Π up */}
      {piLen > 4 && (
        <g>
          <line
            x1="106"
            y1={sphereY}
            x2="106"
            y2={sphereY - piLen}
            stroke="#0F766E"
            strokeWidth="3.2"
          />
          <polygon
            points={`106,${sphereY - piLen - 7} 100.5,${sphereY - piLen + 3} 111.5,${sphereY - piLen + 3}`}
            fill="#0F766E"
          />
          <text
            x="95"
            y={sphereY - piLen + 4}
            fill="#0F766E"
            stroke="var(--exam-paper)"
            strokeWidth="4"
            strokeLinejoin="round"
            style={{ paintOrder: "stroke" }}
            fontSize="13"
            fontWeight="700"
            textAnchor="end"
          >
            Π
          </text>
        </g>
      )}
      <text
        x="110"
        y="24"
        direction="rtl"
        fill="#334155"
        fontSize="11"
        fontWeight="600"
        textAnchor="middle"
      >
        {Math.round(clamped * 100)}% مغمورة
      </text>
    </svg>
  )
}

export function MassAndKExploreSvg({
  m = 100,
  k = 80,
}: {
  m?: number
  k?: number
}) {
  const refParams = useMemo(
    () => ({ ...generateE10(0).params, m: 100, k: 80 }),
    []
  )
  const curParams = useMemo(() => ({ ...generateE10(0).params, m, k }), [m, k])
  const curDerived = useMemo(
    () => VerticalMotion.derive(curParams),
    [curParams]
  )
  const vLim = curDerived.v_lim.value
  const refVLim = VerticalMotion.derive(refParams).v_lim.value
  const tMax = 8
  const curSeries = useMemo(() => vOfTSeries(curParams, tMax, 40), [curParams])
  const refSeries = useMemo(() => vOfTSeries(refParams, tMax, 40), [refParams])

  const xScale = scaleLinear().domain([0, tMax]).range([36, 290])
  const yMax = Math.max(25, Math.ceil((Math.max(vLim, refVLim) * 1.15) / 5) * 5)
  const yScale = scaleLinear().domain([0, yMax]).range([152, 18])

  const toPath = (pts: { x: number; y: number }[]) =>
    pts
      .map(
        (pt, i) =>
          `${i === 0 ? "M" : "L"} ${xScale(pt.x).toFixed(1)} ${yScale(pt.y).toFixed(1)}`
      )
      .join(" ")

  return (
    <svg
      className="plot block max-h-full w-auto max-w-full"
      viewBox="0 0 310 185"
      role="img"
      aria-label="مقارنة منحنى السرعة عند تغيير الكتلة ومعامل الاحتكاك"
    >
      <rect
        x="0"
        y="0"
        width="310"
        height="185"
        rx="8"
        fill="var(--exam-paper)"
      />
      {[5, 10, 15, 20, 25, 30, 35]
        .filter((v) => v <= yMax)
        .map((v) => (
          <line
            key={`g-${v}`}
            x1="36"
            y1={yScale(v)}
            x2="290"
            y2={yScale(v)}
            stroke="var(--exam-grid-minor)"
            strokeWidth="0.9"
          />
        ))}
      <line
        x1="36"
        y1="152"
        x2="296"
        y2="152"
        stroke="#1E293B"
        strokeWidth="1.6"
      />
      <polygon points="300,152 292,148 292,156" fill="#1E293B" />
      <line
        x1="36"
        y1="152"
        x2="36"
        y2="14"
        stroke="#1E293B"
        strokeWidth="1.6"
      />
      <polygon points="36,10 32,18 40,18" fill="#1E293B" />
      {/* Reference ghost curve */}
      <path
        d={toPath(refSeries)}
        fill="none"
        stroke="#94A3B8"
        strokeWidth="2"
        strokeDasharray="4 4"
      />
      {/* Active curve */}
      <path
        d={toPath(curSeries)}
        fill="none"
        stroke="#4338CA"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Active asymptote */}
      <line
        x1="36"
        y1={yScale(vLim)}
        x2="290"
        y2={yScale(vLim)}
        stroke="#0F766E"
        strokeWidth="1.4"
        strokeDasharray="4 3"
      />
      <text
        x="288"
        y={Math.max(26, yScale(vLim) - 6)}
        fill="#0F766E"
        fontSize="11"
        fontWeight="700"
        textAnchor="end"
      >
        v
        <tspan dy="2.5" fontSize="8.5">
          ℓ
        </tspan>
        <tspan dy="-2.5"> = {formatPlainNumber(vLim, 3)} m/s</tspan>
      </text>
      <text
        x="163"
        y="174"
        fill="#334155"
        fontSize="11"
        fontWeight="600"
        textAnchor="middle"
      >
        t (s)
      </text>
      <text
        x="42"
        y="24"
        fill="#334155"
        fontSize="11"
        fontWeight="600"
        textAnchor="start"
      >
        v (m/s)
      </text>
      <text x="30" y="156" fill="#334155" fontSize="10" textAnchor="end">
        0
      </text>
      <text x="290" y="165" fill="#334155" fontSize="10" textAnchor="end">
        8
      </text>
    </svg>
  )
}

export function GraphWorkshopSvg({
  params,
  tMax = 6,
  showTangent = true,
  showAsymptote = true,
  showTau = true,
  yMajorStep = 2,
  xMajorStep = 1,
}: {
  params?: VerticalMotionParams
  tMax?: number
  showTangent?: boolean
  showAsymptote?: boolean
  showTau?: boolean
  yMajorStep?: number
  xMajorStep?: number
}) {
  const effectiveParams = useMemo(
    () => params ?? generateE10(0).params,
    [params]
  )
  const d = useMemo(
    () => VerticalMotion.derive(effectiveParams),
    [effectiveParams]
  )
  const vLim = d.v_lim.value
  const tau = d.tau.value
  const series = useMemo(
    () => vOfTSeries(effectiveParams, tMax, 50),
    [effectiveParams, tMax]
  )

  const yMax = Math.ceil((vLim * 1.2) / yMajorStep) * yMajorStep
  const xScale = scaleLinear().domain([0, tMax]).range([40, 326])
  const yScale = scaleLinear().domain([0, yMax]).range([156, 16])

  const xTicks = Array.from(
    { length: Math.floor(tMax / xMajorStep) + 1 },
    (_, i) => Number((i * xMajorStep).toFixed(2))
  )
  const yTicks = Array.from(
    { length: Math.floor(yMax / yMajorStep) + 1 },
    (_, i) => Number((i * yMajorStep).toFixed(2))
  )

  const pathD = series
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"} ${xScale(pt.x).toFixed(1)} ${yScale(pt.y).toFixed(1)}`
    )
    .join(" ")

  return (
    <svg
      className="plot block max-h-full w-auto max-w-full"
      viewBox="0 0 344 190"
      role="img"
      aria-label="منحنى السرعة بدلالة الزمن على ورق مليمتري مع المماس والزمن المميز"
    >
      <rect
        x="0"
        y="0"
        width="344"
        height="190"
        rx="6"
        fill="var(--exam-paper)"
      />
      {/* Minor grid */}
      <g stroke="var(--exam-grid-minor)" strokeWidth="0.6">
        {xTicks
          .slice(0, -1)
          .map((x) =>
            [0.2, 0.4, 0.6, 0.8].map((f) => (
              <line
                key={`mx-${x}-${f}`}
                x1={xScale(x + f * xMajorStep)}
                y1={16}
                x2={xScale(x + f * xMajorStep)}
                y2={156}
              />
            ))
          )}
        {yTicks
          .slice(0, -1)
          .map((y) =>
            [0.2, 0.4, 0.6, 0.8].map((f) => (
              <line
                key={`my-${y}-${f}`}
                x1={40}
                y1={yScale(y + f * yMajorStep)}
                x2={326}
                y2={yScale(y + f * yMajorStep)}
              />
            ))
          )}
      </g>
      {/* Major grid */}
      <g stroke="var(--exam-grid-major)" strokeWidth="1">
        {xTicks.map((x) => (
          <line
            key={`gx-${x}`}
            x1={xScale(x)}
            y1={16}
            x2={xScale(x)}
            y2={156}
          />
        ))}
        {yTicks.map((y) => (
          <line
            key={`gy-${y}`}
            x1={40}
            y1={yScale(y)}
            x2={326}
            y2={yScale(y)}
          />
        ))}
      </g>
      {/* Axes */}
      <line
        x1={40}
        y1={156}
        x2={332}
        y2={156}
        stroke="#1C1917"
        strokeWidth="1.6"
      />
      <polygon points="336,156 328,152 328,160" fill="#1C1917" />
      <line
        x1={40}
        y1={156}
        x2={40}
        y2={12}
        stroke="#1C1917"
        strokeWidth="1.6"
      />
      <polygon points="40,8 36,16 44,16" fill="#1C1917" />
      {/* Asymptote */}
      {showAsymptote && (
        <g>
          <line
            x1={40}
            y1={yScale(vLim)}
            x2={326}
            y2={yScale(vLim)}
            stroke="#0F766E"
            strokeWidth="1.6"
            strokeDasharray="5 3"
          />
          <text
            x={324}
            y={yScale(vLim) - 5}
            fill="#0F766E"
            fontSize="10.5"
            fontWeight="700"
            textAnchor="end"
          >
            v
            <tspan dy="2" fontSize="8">
              ℓ
            </tspan>
          </text>
        </g>
      )}
      {/* Tangent at t=0 */}
      {showTangent && Number.isFinite(tau) && tau <= tMax && (
        <line
          x1={xScale(0)}
          y1={yScale(0)}
          x2={xScale(tau)}
          y2={yScale(vLim)}
          stroke="#DC2626"
          strokeWidth="1.8"
          strokeDasharray="4 2"
        />
      )}
      {/* Tau drop line */}
      {showTau && Number.isFinite(tau) && tau <= tMax && (
        <g>
          <line
            x1={xScale(tau)}
            y1={yScale(vLim)}
            x2={xScale(tau)}
            y2={156}
            stroke="#4338CA"
            strokeWidth="1.6"
            strokeDasharray="4 3"
          />
          <circle cx={xScale(tau)} cy={yScale(vLim)} r="3.5" fill="#4338CA" />
          <text
            x={xScale(tau)}
            y={148}
            fill="#4338CA"
            fontSize="11"
            fontWeight="700"
            textAnchor="middle"
          >
            τ
          </text>
        </g>
      )}
      {/* Curve */}
      <path
        d={pathD}
        fill="none"
        stroke="#1D4ED8"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Labels */}
      <g
        fill="#1C1917"
        fontSize="10"
        fontFamily="IBM Plex Sans Arabic, sans-serif"
      >
        {xTicks.map((x) => (
          <text key={`tx-${x}`} x={xScale(x)} y={170} textAnchor="middle">
            {formatPlainNumber(x, 2)}
          </text>
        ))}
        {yTicks.map((y) => (
          <text key={`ty-${y}`} x={34} y={yScale(y) + 4} textAnchor="end">
            {formatPlainNumber(y, 2)}
          </text>
        ))}
        <text x={183} y={184} textAnchor="middle" fontWeight="600">
          t (s)
        </text>
        <text x={46} y={24} textAnchor="start" fontWeight="600">
          v (m/s)
        </text>
      </g>
    </svg>
  )
}

export function VacuumCompareSvg({ vacuum = false }: { vacuum?: boolean }) {
  const airParams = useMemo(() => generateE10(0).params, [])
  const vacParams = useMemo(
    () => ({ ...generateE10(0).params, drag: "none" as const, k: 0 }),
    []
  )
  const tMax = 4
  const airSeries = useMemo(() => vOfTSeries(airParams, tMax, 40), [airParams])
  const vacSeries = useMemo(() => vOfTSeries(vacParams, tMax, 20), [vacParams])

  const xScale = scaleLinear().domain([0, tMax]).range([40, 290])
  const yScale = scaleLinear().domain([0, 40]).range([152, 18])

  const toPath = (pts: { x: number; y: number }[]) =>
    pts
      .map(
        (pt, i) =>
          `${i === 0 ? "M" : "L"} ${xScale(pt.x).toFixed(1)} ${yScale(pt.y).toFixed(1)}`
      )
      .join(" ")

  return (
    <svg
      className="plot block max-h-full w-auto max-w-full"
      viewBox="0 0 310 185"
      role="img"
      aria-label="مقارنة السقوط في الهواء والسقوط الحر في الفراغ"
    >
      <rect
        x="0"
        y="0"
        width="310"
        height="185"
        rx="8"
        fill="var(--exam-paper)"
      />
      {[10, 20, 30, 40].map((v) => (
        <line
          key={`vg-${v}`}
          x1="40"
          y1={yScale(v)}
          x2="290"
          y2={yScale(v)}
          stroke="var(--exam-grid-minor)"
          strokeWidth="0.9"
        />
      ))}
      <line
        x1="40"
        y1="152"
        x2="296"
        y2="152"
        stroke="#1E293B"
        strokeWidth="1.6"
      />
      <polygon points="300,152 292,148 292,156" fill="#1E293B" />
      <line
        x1="40"
        y1="152"
        x2="40"
        y2="14"
        stroke="#1E293B"
        strokeWidth="1.6"
      />
      <polygon points="40,10 36,18 44,18" fill="#1E293B" />
      {/* Air curve */}
      <path
        d={toPath(airSeries)}
        fill="none"
        stroke="#15803D"
        strokeWidth={vacuum ? 2 : 3.2}
        opacity={vacuum ? 0.38 : 1}
        strokeLinecap="round"
      />
      {/* Vacuum straight line */}
      <path
        d={toPath(vacSeries)}
        fill="none"
        stroke="#4338CA"
        strokeWidth={vacuum ? 3.2 : 2}
        strokeDasharray={vacuum ? undefined : "5 4"}
        opacity={vacuum ? 1 : 0.5}
        strokeLinecap="round"
      />
      <text
        x="286"
        y={yScale(36)}
        fill="#4338CA"
        fontSize="11"
        fontWeight="700"
        textAnchor="end"
      >
        v = g·t
      </text>
      <text
        x="286"
        y={yScale(14)}
        fill="#15803D"
        fontSize="11"
        fontWeight="700"
        textAnchor="end"
      >
        vℓ
      </text>
      <text
        x="165"
        y="174"
        fill="#334155"
        fontSize="11"
        fontWeight="600"
        textAnchor="middle"
      >
        t (s)
      </text>
      <text
        x="46"
        y="24"
        fill="#334155"
        fontSize="11"
        fontWeight="600"
        textAnchor="start"
      >
        v (m/s)
      </text>
      <text x="34" y="156" fill="#334155" fontSize="10" textAnchor="end">
        0
      </text>
      <text x="290" y="165" fill="#334155" fontSize="10" textAnchor="end">
        4
      </text>
    </svg>
  )
}
