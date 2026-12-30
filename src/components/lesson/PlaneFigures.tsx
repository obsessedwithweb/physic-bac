import { scaleLinear } from "d3-scale"
import { useMemo } from "react"

import { Plane } from "@/engine/physics/plane"
import { formatPlainNumber } from "@/engine/units"

const HALO = {
  stroke: "#FFFFFF",
  strokeWidth: 4,
  strokeLinejoin: "round" as const,
  paintOrder: "stroke" as const,
}

/** 1. Horizontal crate on a flat surface (inertia, friction, first law) */
export function FlatSurfaceSvg({
  frictionN = 6,
  pushN = 6,
}: {
  frictionN?: number
  pushN?: number
}) {
  const fLen = Math.min(68, frictionN * 5)
  const pLen = 44
  const rLen = 44
  const pushLen = Math.min(68, pushN * 5)
  const net = pushN - frictionN

  return (
    <svg
      className="stage block max-h-full w-full max-w-full"
      viewBox="0 0 340 200"
      role="img"
      aria-label="صندوق على سطح أفقي مع القوى"
    >
      <rect
        x="0"
        y="0"
        width="340"
        height="200"
        rx="10"
        fill="var(--exam-paper)"
      />
      {/* Bench floor */}
      <rect
        x="20"
        y="114"
        width="300"
        height="12"
        rx="3"
        fill="#CBD5E1"
        stroke="#64748B"
        strokeWidth="1"
      />
      <text
        x="170"
        y="182"
        direction="rtl"
        fill="#334155"
        fontSize="12"
        fontWeight="700"
        textAnchor="middle"
      >
        {Math.abs(net) < 0.1
          ? "محصلة القوى = 0 (سرعة ثابتة)"
          : net > 0
            ? "تسارع نحو اليمين"
            : "تباطؤ بسبب الاحتكاك"}
      </text>
      {/* Crate */}
      <g transform="translate(170, 94)">
        <rect
          x="-32"
          y="-20"
          width="64"
          height="40"
          rx="4"
          fill="#E6B980"
          stroke="#78350F"
          strokeWidth="2"
        />
        <line
          x1="-26"
          y1="-14"
          x2="26"
          y2="14"
          stroke="#92400E"
          strokeWidth="1.2"
          opacity="0.45"
        />
        <line
          x1="26"
          y1="-14"
          x2="-26"
          y2="14"
          stroke="#92400E"
          strokeWidth="1.2"
          opacity="0.45"
        />
        <circle cx="0" cy="0" r="3" fill="#0F172A" />
        {/* P down */}
        <line
          x1="0"
          y1="0"
          x2="0"
          y2={pLen}
          stroke="var(--force-p)"
          strokeWidth="3"
        />
        <polygon
          points={`0,${pLen + 7} -5,${pLen - 2} 5,${pLen - 2}`}
          fill="var(--force-p)"
        />
        <text
          x="12"
          y={pLen + 3}
          fill="var(--force-p)"
          fontSize="13"
          fontWeight="700"
          {...HALO}
        >
          P
        </text>
        {/* R up */}
        <line
          x1="0"
          y1="0"
          x2="0"
          y2={-rLen}
          stroke="var(--force-r)"
          strokeWidth="3"
        />
        <polygon
          points={`0,${-rLen - 7} -5,${-rLen + 2} 5,${-rLen + 2}`}
          fill="var(--force-r)"
        />
        <text
          x="12"
          y={-rLen + 4}
          fill="var(--force-r)"
          fontSize="13"
          fontWeight="700"
          {...HALO}
        >
          R
        </text>
        {/* Friction f left */}
        {fLen > 2 && (
          <g>
            <line
              x1="0"
              y1="0"
              x2={-fLen}
              y2="0"
              stroke="var(--force-f)"
              strokeWidth="3"
            />
            <polygon
              points={`${-fLen - 7},0 ${-fLen + 2},-5 ${-fLen + 2},5`}
              fill="var(--force-f)"
            />
            <text
              x={-fLen - 2}
              y="-11"
              fill="var(--force-f)"
              fontSize="13"
              fontWeight="700"
              textAnchor="middle"
              {...HALO}
            >
              f
            </text>
          </g>
        )}
        {/* Applied push F right */}
        {pushLen > 2 && (
          <g>
            <line
              x1="0"
              y1="0"
              x2={pushLen}
              y2="0"
              stroke="var(--force-fext)"
              strokeWidth="3"
            />
            <polygon
              points={`${pushLen + 7},0 ${pushLen - 2},-5 ${pushLen - 2},5`}
              fill="var(--force-fext)"
            />
            <text
              x={pushLen + 2}
              y="-11"
              fill="var(--force-fext)"
              fontSize="13"
              fontWeight="700"
              textAnchor="middle"
              {...HALO}
            >
              F
            </text>
          </g>
        )}
      </g>
    </svg>
  )
}

/** 2. Inclined plane scene with split P toggle driven by Plane engine */
export function InclineSceneSvg({
  angleDeg = 30,
  frictionN = 4,
  splitP = true,
}: {
  angleDeg?: number
  frictionN?: number
  splitP?: boolean
}) {
  const fs = useMemo(
    () => Plane.forces({ angleDeg, massKg: 2, g: 10, frictionN, lengthM: 4 }),
    [angleDeg, frictionN]
  )
  const rad = (angleDeg * Math.PI) / 180
  const floorY = 176
  const leftX = 48
  const len = 225
  const rightX = leftX + Math.cos(rad) * len
  const topY = floorY - Math.sin(rad) * len
  const scale = 2.4
  const gx = leftX + Math.cos(rad) * 100 + Math.sin(rad) * 16
  const gy = topY + Math.sin(rad) * 100 - Math.cos(rad) * 16

  return (
    <svg
      className="stage block max-h-full w-full max-w-full"
      viewBox="0 0 340 220"
      role="img"
      aria-label="صندوق على مستوٍ مائل"
    >
      <rect
        x="0"
        y="0"
        width="340"
        height="220"
        rx="10"
        fill="var(--exam-paper)"
      />
      <rect x="20" y={floorY} width="300" height="10" rx="2" fill="#CBD5E1" />
      <polygon
        points={`${leftX},${topY} ${rightX},${floorY} ${leftX},${floorY}`}
        fill="#64748B"
        opacity="0.88"
        stroke="#334155"
        strokeWidth="1.8"
      />
      <text
        x={rightX - 42}
        y={floorY - 8}
        fill="#FDE68A"
        stroke="#1E293B"
        strokeWidth="3.5"
        style={{ paintOrder: "stroke" }}
        fontSize="12"
        fontWeight="700"
        textAnchor="end"
      >
        α={angleDeg}°
      </text>
      <g transform={`translate(${gx}, ${gy}) rotate(${angleDeg})`}>
        <rect
          x="-20"
          y="-15"
          width="40"
          height="30"
          rx="3"
          fill="#E6B980"
          stroke="#78350F"
          strokeWidth="1.8"
        />
        <circle cx="0" cy="0" r="2.5" fill="#0F172A" />
        {/* R */}
        <line
          x1="0"
          y1="0"
          x2="0"
          y2={-fs.R * scale}
          stroke="var(--force-r)"
          strokeWidth="2.8"
        />
        <polygon
          points={`0,${-fs.R * scale - 6} -4.5,${-fs.R * scale + 2} 4.5,${-fs.R * scale + 2}`}
          fill="var(--force-r)"
        />
        <text
          x="10"
          y={-fs.R * scale + 3}
          fill="var(--force-r)"
          fontSize="12"
          fontWeight="700"
          {...HALO}
        >
          R
        </text>
        {/* f */}
        {fs.f > 0.2 && (
          <g>
            <line
              x1="0"
              y1="0"
              x2={-fs.f * scale}
              y2="0"
              stroke="var(--force-f)"
              strokeWidth="2.8"
            />
            <polygon
              points={`${-fs.f * scale - 6},0 ${-fs.f * scale + 2},-4.5 ${-fs.f * scale + 2},4.5`}
              fill="var(--force-f)"
            />
            <text
              x={-fs.f * scale - 4}
              y="-9"
              fill="var(--force-f)"
              fontSize="12"
              fontWeight="700"
              textAnchor="middle"
              {...HALO}
            >
              f
            </text>
          </g>
        )}
        {/* Split P */}
        {splitP && (
          <g>
            <line
              x1="0"
              y1="0"
              x2={fs.Px * scale}
              y2="0"
              stroke="var(--force-p)"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <text
              x={fs.Px * scale + 6}
              y="4"
              fill="var(--force-p)"
              fontSize="11"
              fontWeight="700"
              {...HALO}
            >
              Px
            </text>
            <line
              x1="0"
              y1="0"
              x2="0"
              y2={fs.Py * scale}
              stroke="var(--force-p)"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <text
              x="-8"
              y={fs.Py * scale + 4}
              fill="var(--force-p)"
              fontSize="11"
              fontWeight="700"
              textAnchor="end"
              {...HALO}
            >
              Py
            </text>
          </g>
        )}
      </g>
      <g transform={`translate(${gx}, ${gy})`} opacity={splitP ? 0.35 : 1}>
        <line
          x1="0"
          y1="0"
          x2="0"
          y2={fs.P * scale}
          stroke="var(--force-p)"
          strokeWidth="2.8"
        />
        <polygon
          points={`0,${fs.P * scale + 6} -4.5,${fs.P * scale - 2} 4.5,${fs.P * scale - 2}`}
          fill="var(--force-p)"
        />
        <text
          x="10"
          y={fs.P * scale + 2}
          fill="var(--force-p)"
          fontSize="12"
          fontWeight="700"
          {...HALO}
        >
          P
        </text>
      </g>
    </svg>
  )
}

/** 3. Horizontal crate pulled by an angled force F at angle β */
export function AngledPullSvg({
  pullAngleDeg = 30,
}: {
  pullAngleDeg?: number
}) {
  const rad = (pullAngleDeg * Math.PI) / 180
  const fLen = 74
  const fx = fLen * Math.cos(rad)
  const fy = fLen * Math.sin(rad)

  return (
    <svg
      className="stage block max-h-full w-full max-w-full"
      viewBox="0 0 340 195"
      role="img"
      aria-label="سحب صندوق بقوة مائلة بزاوية"
    >
      <rect
        x="0"
        y="0"
        width="340"
        height="195"
        rx="10"
        fill="var(--exam-paper)"
      />
      <rect
        x="20"
        y="138"
        width="300"
        height="12"
        rx="3"
        fill="#CBD5E1"
        stroke="#64748B"
        strokeWidth="1"
      />
      <g transform="translate(150, 118)">
        <rect
          x="-32"
          y="-20"
          width="64"
          height="40"
          rx="4"
          fill="#E6B980"
          stroke="#78350F"
          strokeWidth="2"
        />
        <circle cx="0" cy="0" r="3" fill="#0F172A" />
        {/* P down */}
        <line
          x1="0"
          y1="0"
          x2="0"
          y2="52"
          stroke="var(--force-p)"
          strokeWidth="2.8"
        />
        <polygon points="0,58 -4.5,49 4.5,49" fill="var(--force-p)" />
        <text
          x="10"
          y="54"
          fill="var(--force-p)"
          fontSize="12"
          fontWeight="700"
          {...HALO}
        >
          P
        </text>
        {/* R up */}
        <line
          x1="0"
          y1="0"
          x2="0"
          y2={-(52 - fy * 0.45)}
          stroke="var(--force-r)"
          strokeWidth="2.8"
        />
        <polygon
          points={`0,${-(52 - fy * 0.45) - 6} -4.5,${-(52 - fy * 0.45) + 2} 4.5,${-(52 - fy * 0.45) + 2}`}
          fill="var(--force-r)"
        />
        <text
          x="-11"
          y={-(52 - fy * 0.45) + 4}
          fill="var(--force-r)"
          fontSize="12"
          fontWeight="700"
          textAnchor="end"
          {...HALO}
        >
          R
        </text>
        {/* f left */}
        <line
          x1="0"
          y1="0"
          x2="-46"
          y2="0"
          stroke="var(--force-f)"
          strokeWidth="2.8"
        />
        <polygon points="-52,0 -43,-4.5 -43,4.5" fill="var(--force-f)" />
        <text
          x="-48"
          y="-10"
          fill="var(--force-f)"
          fontSize="12"
          fontWeight="700"
          textAnchor="middle"
          {...HALO}
        >
          f
        </text>
        {/* Dashed projections of F */}
        <line
          x1="0"
          y1="0"
          x2={fx}
          y2="0"
          stroke="var(--force-fext)"
          strokeWidth="1.8"
          strokeDasharray="4 3"
        />
        <line
          x1={fx}
          y1="0"
          x2={fx}
          y2={-fy}
          stroke="var(--force-fext)"
          strokeWidth="1.8"
          strokeDasharray="4 3"
        />
        {/* Angled pull F */}
        <line
          x1="0"
          y1="0"
          x2={fx}
          y2={-fy}
          stroke="var(--force-fext)"
          strokeWidth="3.2"
        />
        <polygon
          points={`${fx + Math.cos(rad) * 6},${-fy - Math.sin(rad) * 6} ${fx - Math.cos(rad - 0.5) * 6},${-fy + Math.sin(rad - 0.5) * 6} ${fx - Math.cos(rad + 0.5) * 6},${-fy + Math.sin(rad + 0.5) * 6}`}
          fill="var(--force-fext)"
        />
        <text
          x={fx + 8}
          y={-fy - 2}
          fill="var(--force-fext)"
          fontSize="13"
          fontWeight="700"
          {...HALO}
        >
          F
        </text>
        <text
          x={fx * 0.55}
          y="15"
          fill="var(--force-fext)"
          fontSize="10.5"
          fontWeight="700"
          textAnchor="middle"
          {...HALO}
        >
          F cos β
        </text>
        <text x="38" y="-8" fill="#B45309" fontSize="11" fontWeight="700">
          β={pullAngleDeg}°
        </text>
      </g>
    </svg>
  )
}

/** 4. Cart with hanging ball pendulum showing Galilean ground vs bus view */
export function CartPendulumSvg({
  cartAccel = 4,
  busView = false,
}: {
  cartAccel?: number
  busView?: boolean
}) {
  const angleDeg = Math.round((Math.atan(cartAccel / 10) * 180) / Math.PI)
  const rad = (angleDeg * Math.PI) / 180
  const rope = 46
  const ballX = -Math.sin(rad) * rope
  const ballY = Math.cos(rad) * rope

  return (
    <svg
      className="stage block max-h-full w-full max-w-full"
      viewBox="0 0 340 190"
      role="img"
      aria-label="حافلة مع كرة معلّقة بخيط تميل نحو الخلف أثناء التسارع"
    >
      <rect
        x="0"
        y="0"
        width="340"
        height="190"
        rx="10"
        fill={busView ? "#FEF3C7" : "var(--exam-paper)"}
      />
      <rect x="20" y="148" width="300" height="10" rx="2" fill="#94A3B8" />
      <text
        x="170"
        y="24"
        direction="rtl"
        fill={busView ? "#92400E" : "#312E81"}
        fontSize="12"
        fontWeight="700"
        textAnchor="middle"
      >
        {busView
          ? "منظر من داخل الحافلة (مرجع غير غاليلي)"
          : "منظر من الأرض (مرجع سطحي أرضي غاليلي)"}
      </text>
      {/* Cart body */}
      <g transform="translate(170, 102)">
        <rect
          x="-78"
          y="-36"
          width="156"
          height="68"
          rx="10"
          fill="#FFFFFF"
          stroke="#1E293B"
          strokeWidth="2.2"
        />
        {/* Wheels */}
        <circle
          cx="-46"
          cy="36"
          r="11"
          fill="#334155"
          stroke="#0F172A"
          strokeWidth="2"
        />
        <circle
          cx="46"
          cy="36"
          r="11"
          fill="#334155"
          stroke="#0F172A"
          strokeWidth="2"
        />
        {/* Hanging pendulum */}
        <line
          x1="0"
          y1="-34"
          x2={ballX}
          y2={-34 + ballY}
          stroke="#475569"
          strokeWidth="2.2"
        />
        <circle
          cx={ballX}
          cy={-34 + ballY}
          r="9"
          fill="#4338CA"
          stroke="#1E1B4B"
          strokeWidth="1.8"
        />
        {/* Acceleration arrow */}
        <line
          x1="88"
          y1="0"
          x2="128"
          y2="0"
          stroke="var(--vec-a)"
          strokeWidth="3"
        />
        <polygon points="134,0 125,-5 125,5" fill="var(--vec-a)" />
        <text
          x="110"
          y="-10"
          fill="var(--vec-a)"
          fontSize="12"
          fontWeight="700"
          textAnchor="middle"
          {...HALO}
        >
          a
        </text>
      </g>
      <text
        x="170"
        y="176"
        direction="rtl"
        fill="#334155"
        fontSize="11.5"
        fontWeight="600"
        textAnchor="middle"
      >
        زاوية ميل الخيط: {angleDeg}°
      </text>
    </svg>
  )
}

/** 5. Two skaters pushing each other on ice (action-reaction on two different bodies) */
export function TwoSkatersSvg({
  pushed = true,
  massA = 80,
}: {
  pushed?: boolean
  massA?: number
}) {
  const sep = pushed ? 34 : 0
  const arrowLen = pushed ? 52 : 24

  return (
    <svg
      className="stage block max-h-full w-full max-w-full"
      viewBox="0 0 340 190"
      role="img"
      aria-label="متزلجان يتدافعان بقوتين متساويتين ومتعاكستين"
    >
      <rect x="0" y="0" width="340" height="190" rx="10" fill="#EFF6FF" />
      <rect
        x="20"
        y="142"
        width="300"
        height="10"
        rx="3"
        fill="#BAE6FD"
        stroke="#38BDF8"
        strokeWidth="1.2"
      />
      {/* Skater A (left) */}
      <g transform={`translate(${128 - sep}, 102)`}>
        <circle cx="0" cy="-22" r="12" fill="#4338CA" />
        <rect x="-12" y="-8" width="24" height="36" rx="8" fill="#4338CA" />
        <text
          x="0"
          y="66"
          fill="#1E293B"
          fontSize="11"
          fontWeight="700"
          textAnchor="middle"
        >
          A ({massA}kg)
        </text>
        <line
          x1="-12"
          y1="8"
          x2={-12 - arrowLen}
          y2="8"
          stroke="var(--force-f)"
          strokeWidth="3.2"
        />
        <polygon
          points={`${-18 - arrowLen},8 ${-9 - arrowLen},3 ${-9 - arrowLen},13`}
          fill="var(--force-f)"
        />
        <text
          x={-14 - arrowLen / 2}
          y="-3"
          fill="var(--force-f)"
          fontSize="11"
          fontWeight="700"
          textAnchor="middle"
          {...HALO}
        >
          F B/A
        </text>
      </g>
      {/* Skater B (right) */}
      <g transform={`translate(${212 + sep}, 102)`}>
        <circle cx="0" cy="-22" r="12" fill="#0F766E" />
        <rect x="-12" y="-8" width="24" height="36" rx="8" fill="#0F766E" />
        <text
          x="0"
          y="66"
          fill="#1E293B"
          fontSize="11"
          fontWeight="700"
          textAnchor="middle"
        >
          B (60kg)
        </text>
        <line
          x1="12"
          y1="8"
          x2={12 + arrowLen}
          y2="8"
          stroke="var(--force-p)"
          strokeWidth="3.2"
        />
        <polygon
          points={`${18 + arrowLen},8 ${9 + arrowLen},3 ${9 + arrowLen},13`}
          fill="var(--force-p)"
        />
        <text
          x={14 + arrowLen / 2}
          y="-3"
          fill="var(--force-p)"
          fontSize="11"
          fontWeight="700"
          textAnchor="middle"
          {...HALO}
        >
          F A/B
        </text>
      </g>
      <text
        x="170"
        y="24"
        direction="rtl"
        fill="#1E293B"
        fontSize="12"
        fontWeight="700"
        textAnchor="middle"
      >
        نفس الشدة وجهتان متعاكستان على جسمين مختلفين
      </text>
    </svg>
  )
}

/** 6. Energy bars (Ec, Epp, Wf) synced with position on incline */
export function EnergyBarsSvg({
  posFrac = 0.5,
  systemEarth = true,
}: {
  posFrac?: number
  systemEarth?: boolean
}) {
  const frac = Math.max(0, Math.min(1, posFrac))
  const eTot = 100
  const epp = systemEarth ? eTot * (1 - frac) : 0
  const wf = 20 * frac
  const ec = Math.max(0, eTot * frac - wf)
  const h = (val: number) => Math.max(4, val * 1.15)

  return (
    <svg
      className="plot block max-h-full w-full max-w-full"
      viewBox="0 0 340 190"
      role="img"
      aria-label="الحصيلة الطاقوية على المستوي المائل"
    >
      <rect
        x="0"
        y="0"
        width="340"
        height="190"
        rx="10"
        fill="var(--exam-paper)"
      />
      <text
        x="170"
        y="22"
        direction="rtl"
        fill="#0F172A"
        fontSize="12"
        fontWeight="700"
        textAnchor="middle"
      >
        {systemEarth ? "الجملة: (جسم + أرض)" : "الجملة: (جسم فقط)"}
      </text>
      <line
        x1="40"
        y1="152"
        x2="300"
        y2="152"
        stroke="#1E293B"
        strokeWidth="1.8"
      />
      {/* Ec */}
      <rect
        x="66"
        y={152 - h(ec)}
        width="48"
        height={h(ec)}
        rx="5"
        fill="#4338CA"
      />
      <text
        x="90"
        y="170"
        fill="#0F172A"
        fontSize="12"
        fontWeight="700"
        textAnchor="middle"
      >
        Ec
      </text>
      <text
        x="90"
        y={145 - h(ec)}
        fill="#312E81"
        fontSize="11"
        fontWeight="700"
        textAnchor="middle"
      >
        {Math.round(ec)} J
      </text>
      {/* Epp */}
      <rect
        x="146"
        y={152 - h(epp)}
        width="48"
        height={h(epp)}
        rx="5"
        fill="#0F766E"
        opacity={systemEarth ? 1 : 0.25}
      />
      <text
        x="170"
        y="170"
        fill="#0F172A"
        fontSize="12"
        fontWeight="700"
        textAnchor="middle"
      >
        Epp
      </text>
      <text
        x="170"
        y={145 - h(epp)}
        fill="#0F766E"
        fontSize="11"
        fontWeight="700"
        textAnchor="middle"
      >
        {Math.round(epp)} J
      </text>
      {/* |W(f)| */}
      <rect
        x="226"
        y={152 - h(wf)}
        width="48"
        height={h(wf)}
        rx="5"
        fill="#C2410C"
      />
      <text
        x="250"
        y="170"
        fill="#0F172A"
        fontSize="12"
        fontWeight="700"
        textAnchor="middle"
      >
        |W(f)|
      </text>
      <text
        x="250"
        y={145 - h(wf)}
        fill="#9A3412"
        fontSize="11"
        fontWeight="700"
        textAnchor="middle"
      >
        {Math.round(wf)} J
      </text>
    </svg>
  )
}

/** 7. Plane v(t) plot driven by Plane engine (uniform, accelerating, or decelerating) */
export function PlaneVTSvg({
  accel = 3,
  v0 = 0,
}: {
  accel?: number
  v0?: number
}) {
  const tMax = 4
  const xScale = scaleLinear().domain([0, tMax]).range([42, 312])
  const vEnd = Math.max(0, v0 + accel * tMax)
  const yMax = Math.max(6, Math.ceil(Math.max(v0, vEnd) / 2) * 2)
  const yScale = scaleLinear().domain([0, yMax]).range([152, 22])

  return (
    <svg
      className="plot block max-h-full w-full max-w-full"
      viewBox="0 0 340 190"
      role="img"
      aria-label="منحنى السرعة بدلالة الزمن على المستوي"
    >
      <rect
        x="0"
        y="0"
        width="340"
        height="190"
        rx="8"
        fill="var(--exam-paper)"
      />
      <line
        x1="42"
        y1="152"
        x2="320"
        y2="152"
        stroke="#1E293B"
        strokeWidth="1.6"
      />
      <polygon points="325,152 317,148 317,156" fill="#1E293B" />
      <line
        x1="42"
        y1="152"
        x2="42"
        y2="16"
        stroke="#1E293B"
        strokeWidth="1.6"
      />
      <polygon points="42,12 38,20 46,20" fill="#1E293B" />
      <line
        x1={xScale(0)}
        y1={yScale(v0)}
        x2={xScale(tMax)}
        y2={yScale(vEnd)}
        stroke="#1D4ED8"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <text
        x="176"
        y="176"
        fill="#334155"
        fontSize="11.5"
        fontWeight="600"
        textAnchor="middle"
      >
        t (s)
      </text>
      <text
        x="50"
        y="26"
        fill="#334155"
        fontSize="11.5"
        fontWeight="600"
        textAnchor="start"
      >
        v (m/s)
      </text>
      <text x="36" y="156" fill="#334155" fontSize="10.5" textAnchor="end">
        0
      </text>
      <text x="310" y="166" fill="#334155" fontSize="10.5" textAnchor="end">
        4
      </text>
      <text
        x="52"
        y="44"
        fill="#1D4ED8"
        fontSize="11.5"
        fontWeight="700"
        textAnchor="start"
        {...HALO}
      >
        a = {formatPlainNumber(accel, 2)} m/s²
      </text>
    </svg>
  )
}

/** 8. Recorded chronophotography dots along a track every τ */
export function ChronoDotsSvg({
  mode = "accel",
}: {
  mode?: "accel" | "uniform"
}) {
  const dots =
    mode === "uniform"
      ? [30, 82, 134, 186, 238, 290]
      : [26, 48, 78, 120, 178, 250]

  return (
    <svg
      className="stage block max-h-full w-full max-w-full"
      viewBox="0 0 340 160"
      role="img"
      aria-label="تسجيل التصوير المتعاقب للمواضع"
    >
      <rect
        x="0"
        y="0"
        width="340"
        height="160"
        rx="10"
        fill="var(--exam-paper)"
      />
      <text
        x="170"
        y="26"
        direction="rtl"
        fill="#0F172A"
        fontSize="12"
        fontWeight="700"
        textAnchor="middle"
      >
        {mode === "uniform"
          ? "مسافات متساوية ← حركة مستقيمة منتظمة"
          : "مسافات متزايدة ← حركة مستقيمة متسارعة"}
      </text>
      <line x1="20" y1="88" x2="320" y2="88" stroke="#64748B" strokeWidth="2" />
      {dots.map((x, i) => (
        <g key={i}>
          <circle
            cx={x}
            cy="88"
            r="7"
            fill="#4338CA"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <text
            x={x}
            y="114"
            fill="#1E293B"
            fontSize="11"
            fontWeight="700"
            textAnchor="middle"
          >
            M{i}
          </text>
        </g>
      ))}
      <text
        x="170"
        y="142"
        fill="#475569"
        fontSize="11"
        fontWeight="600"
        textAnchor="middle"
      >
        τ = 0,08 s
      </text>
    </svg>
  )
}
