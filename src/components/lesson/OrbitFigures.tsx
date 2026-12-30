import { useMemo } from "react"

import { BODIES, EllipticOrbit } from "@/engine/physics/orbits"

const EARTH = BODIES.earth

/**
 * Procedural deep-space SVG Earth with day/night terminator, atmospheric glow,
 * simplified Africa/Mediterranean silhouette, and Algeria highlighted.
 * Always stays dark in both light and dark themes.
 */
export function ProceduralEarthSvg({
  cx,
  cy,
  r,
  idSuffix = "main",
  showAlgeria = true,
}: {
  cx: number
  cy: number
  r: number
  idSuffix?: string
  showAlgeria?: boolean
}) {
  const clipId = `earth-clip-${idSuffix}`
  const oceanId = `earth-ocean-${idSuffix}`
  const atmoId = `earth-atmo-${idSuffix}`
  const nightId = `earth-night-${idSuffix}`

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
        <radialGradient id={oceanId} cx="35%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="45%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#0B1F4D" />
        </radialGradient>
        <radialGradient id={atmoId} cx="50%" cy="50%" r="50%">
          <stop offset="80%" stopColor="#38BDF8" stopOpacity="0" />
          <stop offset="93%" stopColor="#38BDF8" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={nightId} x1="15%" y1="15%" x2="88%" y2="85%">
          <stop offset="0%" stopColor="#020617" stopOpacity="0" />
          <stop offset="56%" stopColor="#020617" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0.72" />
        </linearGradient>
      </defs>

      {/* Thin atmospheric glow */}
      <circle cx={cx} cy={cy} r={r * 1.14} fill={`url(#${atmoId})`} />

      {/* Ocean sphere */}
      <circle cx={cx} cy={cy} r={r} fill={`url(#${oceanId})`} />

      {/* Simplified continents clipped to sphere */}
      <g clipPath={`url(#${clipId})`}>
        {/* Europe / Mediterranean edge */}
        <path
          d={`M ${cx - r * 0.45} ${cy - r * 0.72}
              C ${cx - r * 0.15} ${cy - r * 0.88}, ${cx + r * 0.25} ${cy - r * 0.85}, ${cx + r * 0.48} ${cy - r * 0.68}
              C ${cx + r * 0.25} ${cy - r * 0.56}, ${cx - r * 0.05} ${cy - r * 0.5}, ${cx - r * 0.32} ${cy - r * 0.54} Z`}
          fill="#2E7D5B"
          opacity="0.78"
        />
        {/* Africa simplified silhouette */}
        <path
          d={`M ${cx - r * 0.44} ${cy - r * 0.36}
              C ${cx - r * 0.2} ${cy - r * 0.48}, ${cx + r * 0.18} ${cy - r * 0.46}, ${cx + r * 0.34} ${cy - r * 0.32}
              C ${cx + r * 0.52} ${cy - r * 0.1}, ${cx + r * 0.48} ${cy + r * 0.14}, ${cx + r * 0.28} ${cy + r * 0.3}
              C ${cx + r * 0.22} ${cy + r * 0.56}, ${cx + r * 0.12} ${cy + r * 0.8}, ${cx - r * 0.02} ${cy + r * 0.82}
              C ${cx - r * 0.18} ${cy + r * 0.72}, ${cx - r * 0.18} ${cy + r * 0.36}, ${cx - r * 0.28} ${cy + r * 0.16}
              C ${cx - r * 0.46} ${cy + r * 0.02}, ${cx - r * 0.52} ${cy - r * 0.18}, ${cx - r * 0.44} ${cy - r * 0.36} Z`}
          fill="#359268"
          opacity="0.88"
        />
        {/* Sahara warm tint */}
        <path
          d={`M ${cx - r * 0.38} ${cy - r * 0.32}
              C ${cx - r * 0.12} ${cy - r * 0.44}, ${cx + r * 0.16} ${cy - r * 0.4}, ${cx + r * 0.26} ${cy - r * 0.26}
              C ${cx + r * 0.12} ${cy - r * 0.1}, ${cx - r * 0.18} ${cy - r * 0.08}, ${cx - r * 0.4} ${cy - r * 0.16} Z`}
          fill="#C2A164"
          opacity="0.58"
        />
        {/* Algeria marker highlight */}
        {showAlgeria && (
          <g>
            <path
              d={`M ${cx - r * 0.18} ${cy - r * 0.42}
                  L ${cx - r * 0.01} ${cy - r * 0.4}
                  L ${cx + r * 0.03} ${cy - r * 0.24}
                  L ${cx - r * 0.12} ${cy - r * 0.18}
                  L ${cx - r * 0.22} ${cy - r * 0.28} Z`}
              fill="#F59E0B"
              opacity="0.72"
              stroke="#FEF3C7"
              strokeWidth={Math.max(0.8, r * 0.025)}
            />
            <circle
              cx={cx - r * 0.08}
              cy={cy - r * 0.39}
              r={Math.max(2, r * 0.045)}
              fill="#FEF08A"
              stroke="#78350F"
              strokeWidth="0.9"
            />
          </g>
        )}
        {/* Subtle day/night terminator */}
        <circle cx={cx} cy={cy} r={r} fill={`url(#${nightId})`} />
      </g>

      {/* Crisp thin limb ring */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="#7DD3FC"
        strokeWidth="1.2"
        opacity="0.55"
      />
    </g>
  )
}

/**
 * Newton's cannon preview figure for Lesson 1 (hook, predict, name, check, worked).
 * Trajectories are computed from EllipticOrbit & RK4 — zero hard-coded physics curves.
 */
export function OrbitCannonPreviewSvg({
  highlightSpeedKms,
}: {
  highlightSpeedKms?: number
}) {
  const viewW = 360
  const viewH = 260
  const cx = 180
  const cy = 148
  const earthPx = 56
  const scale = earthPx / EARTH.radiusM
  const r0 = EARTH.radiusM + 400_000 // 400 km launch altitude

  const curves = useMemo(() => {
    const samples: Array<{
      id: string
      vKms: number
      color: string
      dash?: string
      label: string
    }> = [
      { id: "sub1", vKms: 5.4, color: "#FB7185", dash: "4 3", label: "يسقط" },
      { id: "circ", vKms: 7.67, color: "#34D399", label: "دائري" },
      {
        id: "ellip",
        vKms: 9.0,
        color: "#FBBF24",
        dash: "6 3",
        label: "إهليلجي",
      },
      { id: "esc", vKms: 11.2, color: "#A78BFA", dash: "3 3", label: "يفلت" },
    ]
    return samples.map((s) => {
      const v0 = s.vKms * 1000
      const spec = EllipticOrbit.fromLaunch(EARTH.massKg, EARTH.radiusM, r0, v0)
      let pts: Array<{ x: number; y: number }> = []
      if (spec.outcome === "circle" || spec.outcome === "ellipse") {
        const steps = 96
        for (let i = 0; i <= steps; i++) {
          const st = EllipticOrbit.stateAt((spec.periodS * i) / steps, spec)
          pts.push({ x: cx + st.x * scale, y: cy - st.y * scale })
        }
      } else {
        const { points } = EllipticOrbit.integrateRK4(
          EARTH.massKg,
          EARTH.radiusM,
          r0,
          v0,
          18,
          220
        )
        pts = points.map((p) => ({ x: cx + p.x * scale, y: cy - p.y * scale }))
      }
      const d = pts
        .map(
          (p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`
        )
        .join(" ")
      return { ...s, d }
    })
  }, [r0, scale])

  const launchY = cy - r0 * scale

  return (
    <svg
      className="stage block max-h-full w-full max-w-full rounded-xl"
      viewBox={`0 0 ${viewW} ${viewH}`}
      role="img"
      aria-label="مدفع نيوتن: مسارات القمر الصناعي حسب السرعة الابتدائية"
    >
      <rect x="0" y="0" width={viewW} height={viewH} rx="12" fill="#060B18" />
      {/* Quiet stars */}
      {[
        [24, 28, 1.1],
        [68, 52, 0.9],
        [112, 22, 1.2],
        [295, 34, 1.1],
        [330, 88, 1],
        [42, 198, 1],
        [94, 232, 0.8],
        [312, 210, 1.2],
        [262, 238, 0.9],
        [336, 152, 0.8],
        [18, 128, 1.1],
      ].map(([x, y, rad], i) => (
        <circle key={i} cx={x} cy={y} r={rad} fill="#E2E8F0" opacity="0.55" />
      ))}

      {/* Trajectories */}
      {curves.map((c) => {
        const emphasized =
          highlightSpeedKms !== undefined &&
          Math.abs(c.vKms - highlightSpeedKms) < 0.8
        return (
          <path
            key={c.id}
            d={c.d}
            fill="none"
            stroke={c.color}
            strokeWidth={emphasized ? 3.2 : 1.9}
            strokeDasharray={c.dash}
            opacity={
              highlightSpeedKms === undefined || emphasized ? 0.92 : 0.35
            }
          />
        )
      })}

      <ProceduralEarthSvg cx={cx} cy={cy} r={earthPx} idSuffix="cannon" />

      {/* Cannon / launch marker */}
      <circle
        cx={cx}
        cy={launchY}
        r="4.5"
        fill="#F8FAFC"
        stroke="#38BDF8"
        strokeWidth="1.5"
      />
      <line
        x1={cx}
        y1={launchY}
        x2={cx + 28}
        y2={launchY}
        stroke="#38BDF8"
        strokeWidth="2.4"
      />
      <polygon
        points={`${cx + 33},${launchY} ${cx + 25},${launchY - 4} ${cx + 25},${launchY + 4}`}
        fill="#38BDF8"
      />
      <text
        x={cx + 38}
        y={launchY + 4}
        fill="#7DD3FC"
        fontSize="11"
        fontWeight="700"
      >
        v₀
      </text>

      {/* Algeria caption */}
      <text
        x={cx}
        y={cy - earthPx - 20}
        direction="rtl"
        fill="#FDE68A"
        fontSize="10"
        fontWeight="600"
        textAnchor="middle"
      >
        الجزائر
      </text>

      {/* Legend pill (textAnchor middle avoids RTL edge flips) */}
      <g transform="translate(22, 224)">
        <rect
          x="0"
          y="0"
          width="316"
          height="26"
          rx="13"
          fill="rgba(6, 11, 24, 0.88)"
          stroke="rgba(148, 163, 184, 0.25)"
          strokeWidth="1"
        />

        <circle cx="30" cy="13" r="4" fill="#FB7185" />
        <text
          x="58"
          y="17"
          direction="rtl"
          fill="#F1F5F9"
          fontSize="11"
          fontWeight="600"
          textAnchor="middle"
        >
          يسقط
        </text>

        <circle cx="104" cy="13" r="4" fill="#34D399" />
        <text
          x="134"
          y="17"
          direction="rtl"
          fill="#F1F5F9"
          fontSize="11"
          fontWeight="600"
          textAnchor="middle"
        >
          دائري
        </text>

        <circle cx="182" cy="13" r="4" fill="#FBBF24" />
        <text
          x="214"
          y="17"
          direction="rtl"
          fill="#F1F5F9"
          fontSize="11"
          fontWeight="600"
          textAnchor="middle"
        >
          إهليلجي
        </text>

        <circle cx="264" cy="13" r="4" fill="#A78BFA" />
        <text
          x="292"
          y="17"
          direction="rtl"
          fill="#F1F5F9"
          fontSize="11"
          fontWeight="600"
          textAnchor="middle"
        >
          يفلت
        </text>
      </g>

      <text
        x={viewW - 12}
        y="18"
        direction="rtl"
        fill="#CBD5E1"
        fontSize="11"
        fontWeight="600"
        textAnchor="start"
      >
        الأيقونة مكبّرة
      </text>
    </svg>
  )
}
