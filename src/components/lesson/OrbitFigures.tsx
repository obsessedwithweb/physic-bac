import { useMemo } from "react"

import { BODIES, CircularOrbit, EllipticOrbit } from "@/engine/physics/orbits"
import { formatPlainNumber } from "@/engine/units"

const EARTH = BODIES.earth
const G0 = CircularOrbit.gravityAccel(EARTH.massKg, EARTH.radiusM)

function SpaceStars({ width, height }: { width: number; height: number }) {
  const pts: Array<[number, number, number]> = [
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
    [152, 32, 0.8],
    [224, 24, 1],
  ]
  return (
    <g>
      <rect x="0" y="0" width={width} height={height} rx="12" fill="#060B18" />
      {pts.map(([x, y, rad], i) => (
        <circle
          key={i}
          cx={(x / 360) * width}
          cy={(y / 260) * height}
          r={rad}
          fill="#E2E8F0"
          opacity="0.52"
        />
      ))}
    </g>
  )
}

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

/**
 * Lesson 2: Universal gravitation — drag altitude away and watch F = GMm/r² shrink as 1/r².
 */
export function OrbitGravitySvg({ altitudeKm = 1200 }: { altitudeKm?: number }) {
  const viewW = 360
  const viewH = 240
  const cx = 104
  const cy = 126
  const earthPx = 42
  const r = EARTH.radiusM + altitudeKm * 1000
  const ratio = r / EARTH.radiusM
  const gRatio = CircularOrbit.gravityAccel(EARTH.massKg, r) / G0
  const satX = Math.min(viewW - 38, cx + earthPx + Math.min(182, (altitudeKm / 6000) * 165 + 24))
  const arrowLen = Math.max(18, Math.min(72, 72 * gRatio))

  return (
    <svg
      className="stage block max-h-full w-full max-w-full rounded-xl"
      viewBox={`0 0 ${viewW} ${viewH}`}
      role="img"
      aria-label="تناقص قوة الجذب العام مع زيادة البعد عن مركز الأرض"
    >
      <SpaceStars width={viewW} height={viewH} />
      {/* Distance line r */}
      <line x1={cx} y1={cy} x2={satX} y2={cy} stroke="#64748B" strokeWidth="1.5" strokeDasharray="4 3" />
      <text
        x={(cx + satX) / 2}
        y={cy - 54}
        fill="#CBD5E1"
        stroke="#060B18"
        strokeWidth="3.5"
        style={{ paintOrder: "stroke" }}
        fontSize="11"
        fontWeight="600"
        textAnchor="middle"
      >
        r = {formatPlainNumber(ratio, 2)} Rₜ
      </text>

      <ProceduralEarthSvg cx={cx} cy={cy} r={earthPx} idSuffix="grav" />

      {/* Gravity arrow shrinking as 1/r² */}
      <line x1={satX} y1={cy} x2={satX - arrowLen} y2={cy} stroke="#FB7185" strokeWidth="3.5" />
      <polygon
        points={`${satX - arrowLen - 7},${cy} ${satX - arrowLen + 2},${cy - 5} ${satX - arrowLen + 2},${cy + 5}`}
        fill="#FB7185"
      />
      <text x={satX - arrowLen / 2} y={cy + 20} fill="#FDA4AF" fontSize="12" fontWeight="700" textAnchor="middle">
        F
      </text>

      {/* Enlarged satellite icon */}
      <g transform={`translate(${satX}, ${cy})`}>
        <rect x="-12" y="-3" width="6" height="6" rx="1" fill="#38BDF8" />
        <rect x="6" y="-3" width="6" height="6" rx="1" fill="#38BDF8" />
        <rect x="-5" y="-5" width="10" height="10" rx="2" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1" />
      </g>

      {/* Readout pill */}
      <g transform="translate(14, 14)">
        <rect x="0" y="0" width="176" height="26" rx="8" fill="rgba(15, 23, 42, 0.85)" stroke="rgba(148, 163, 184, 0.3)" />
        <text x="88" y="17" fill="#FDA4AF" fontSize="11.5" fontWeight="700" textAnchor="middle">
          g/g₀ = {formatPlainNumber(gRatio, 2)}  ·  h = {Math.round(altitudeKm)} km
        </text>
      </g>

      <text x={viewW - 12} y="22" direction="rtl" fill="#CBD5E1" fontSize="10.5" fontWeight="600" textAnchor="start">
        الأيقونة مكبّرة
      </text>
      <text x={viewW / 2} y={viewH - 14} direction="rtl" fill="#E2E8F0" fontSize="11" fontWeight="600" textAnchor="middle">
        {"كلما ابتعد القمر ضعفت الجاذبية وفق \u20661/r²\u2069"}
      </text>
    </svg>
  )
}

/**
 * Lesson 3: Centripetal acceleration — subtract two velocity vectors to see Δv pointing to center.
 */
export function OrbitCentripetalSvg({ showGravity = true }: { showGravity?: boolean }) {
  const viewW = 360
  const viewH = 240
  const cx = 128
  const cy = 128
  const orbitR = 72
  const a1 = -Math.PI * 0.62
  const a2 = -Math.PI * 0.28
  const p1 = { x: cx + orbitR * Math.cos(a1), y: cy + orbitR * Math.sin(a1) }
  const p2 = { x: cx + orbitR * Math.cos(a2), y: cy + orbitR * Math.sin(a2) }
  const vLen = 46
  const v1 = { dx: -Math.sin(a1) * vLen, dy: Math.cos(a1) * vLen }
  const v2 = { dx: -Math.sin(a2) * vLen, dy: Math.cos(a2) * vLen }
  // Triangle origin for Δv = v2 - v1
  const tx = 278
  const ty = 92

  return (
    <svg
      className="stage block max-h-full w-full max-w-full rounded-xl"
      viewBox={`0 0 ${viewW} ${viewH}`}
      role="img"
      aria-label="طرح شعاعي السرعة لإظهار أن التسارع الناظمي متجه نحو المركز"
    >
      <SpaceStars width={viewW} height={viewH} />

      {/* Circular orbit */}
      <circle cx={cx} cy={cy} r={orbitR} fill="none" stroke="#38BDF8" strokeWidth="1.8" strokeDasharray="5 4" opacity="0.7" />
      <circle cx={cx} cy={cy} r="10" fill="#1D4ED8" stroke="#7DD3FC" strokeWidth="1.5" />
      <text x={cx} y={cy + 24} fill="#CBD5E1" fontSize="11" fontWeight="700" textAnchor="middle">O</text>

      {/* Point 1 + v1 */}
      <circle cx={p1.x} cy={p1.y} r="4.5" fill="#F8FAFC" />
      <line x1={p1.x} y1={p1.y} x2={p1.x + v1.dx} y2={p1.y + v1.dy} stroke="#34D399" strokeWidth="2.8" />
      <text x={p1.x + v1.dx * 0.6} y={p1.y + v1.dy * 0.6 - 8} fill="#6EE7B7" fontSize="11.5" fontWeight="700" textAnchor="middle">v₁</text>

      {/* Point 2 + v2 */}
      <circle cx={p2.x} cy={p2.y} r="4.5" fill="#F8FAFC" />
      <line x1={p2.x} y1={p2.y} x2={p2.x + v2.dx} y2={p2.y + v2.dy} stroke="#38BDF8" strokeWidth="2.8" />
      <text x={p2.x + v2.dx - 10} y={p2.y + v2.dy + 12} fill="#7DD3FC" fontSize="11.5" fontWeight="700" textAnchor="end">v₂</text>

      {/* Center-pointing acceleration arrow at midpoint */}
      {showGravity && (
        <g>
          <line x1={p1.x} y1={p1.y} x2={cx + (p1.x - cx) * 0.45} y2={cy + (p1.y - cy) * 0.45} stroke="#FB7185" strokeWidth="2.6" />
          <text x={cx + (p1.x - cx) * 0.52 - 14} y={cy + (p1.y - cy) * 0.52} fill="#FDA4AF" fontSize="11.5" fontWeight="700" textAnchor="middle">aₙ</text>
        </g>
      )}

      {/* Vector subtraction box */}
      <rect x="226" y="42" width="118" height="148" rx="10" fill="rgba(15, 23, 42, 0.85)" stroke="rgba(148, 163, 184, 0.3)" />
      <text x="285" y="62" fill="#E2E8F0" fontSize="11" fontWeight="700" textAnchor="middle">Δv = v₂ − v₁</text>
      <line x1={tx} y1={ty} x2={tx + v1.dx} y2={ty + v1.dy} stroke="#34D399" strokeWidth="2.5" />
      <line x1={tx} y1={ty} x2={tx + v2.dx} y2={ty + v2.dy} stroke="#38BDF8" strokeWidth="2.5" />
      <line x1={tx + v1.dx} y1={ty + v1.dy} x2={tx + v2.dx} y2={ty + v2.dy} stroke="#FB7185" strokeWidth="3" />
      <text x={tx + (v1.dx + v2.dx) / 2 - 4} y={ty + (v1.dy + v2.dy) / 2 + 18} fill="#FDA4AF" fontSize="12" fontWeight="700" textAnchor="middle">
        Δv
      </text>
      <text x="285" y="178" fill="#FDA4AF" fontSize="11" fontWeight="700" textAnchor="middle">
        aₙ = v² / r
      </text>

      <text x={viewW / 2} y={viewH - 14} direction="rtl" fill="#E2E8F0" fontSize="11" fontWeight="600" textAnchor="middle">
        السرعة تتغير جهةً دوماً ← التسارع متجه نحو المركز
      </text>
    </svg>
  )
}

/**
 * Lesson 4: Orbital speed v = √(GM/r) — independent of satellite mass m.
 */
export function OrbitSpeedSvg({
  altitudeKm = 800,
  satMassKg = 500,
}: {
  altitudeKm?: number
  satMassKg?: number
}) {
  const viewW = 360
  const viewH = 240
  const cx = 180
  const cy = 128
  const r = EARTH.radiusM + altitudeKm * 1000
  const vKms = CircularOrbit.orbitalSpeed(EARTH.massKg, r) / 1000
  const earthPx = 42
  const orbitPx = Math.min(92, earthPx + 14 + (altitudeKm / 6000) * 36)
  const satSize = Math.min(18, Math.max(9, 8 + (satMassKg / 2000) * 10))
  const vArrow = Math.min(72, Math.max(30, vKms * 8.5))

  return (
    <svg
      className="stage block max-h-full w-full max-w-full rounded-xl"
      viewBox={`0 0 ${viewW} ${viewH}`}
      role="img"
      aria-label="السرعة المدارية الدائرية تتعلق بالارتفاع وتستقل عن كتلة القمر"
    >
      <SpaceStars width={viewW} height={viewH} />
      <circle cx={cx} cy={cy} r={orbitPx} fill="none" stroke="#34D399" strokeWidth="2" strokeDasharray="5 4" opacity="0.85" />
      <ProceduralEarthSvg cx={cx} cy={cy} r={earthPx} idSuffix="speed" />

      {/* Velocity arrow */}
      <line x1={cx} y1={cy - orbitPx} x2={cx + vArrow} y2={cy - orbitPx} stroke="#38BDF8" strokeWidth="3" />
      <polygon
        points={`${cx + vArrow + 7},${cy - orbitPx} ${cx + vArrow - 2},${cy - orbitPx - 4.5} ${cx + vArrow - 2},${cy - orbitPx + 4.5}`}
        fill="#38BDF8"
      />
      <text x={cx + vArrow / 2} y={cy - orbitPx - 12} fill="#7DD3FC" fontSize="11.5" fontWeight="700" textAnchor="middle">
        v = {formatPlainNumber(vKms, 3)} km/s
      </text>

      {/* Scaled satellite icon representing mass m */}
      <rect
        x={cx - satSize / 2}
        y={cy - orbitPx - satSize / 2}
        width={satSize}
        height={satSize}
        rx="3"
        fill="#F8FAFC"
        stroke="#0F172A"
        strokeWidth="1.2"
      />

      <g transform="translate(14, 14)">
        <rect x="0" y="0" width="186" height="26" rx="8" fill="rgba(15, 23, 42, 0.85)" stroke="rgba(148, 163, 184, 0.3)" />
        <text x="93" y="17" fill="#E2E8F0" fontSize="11" fontWeight="700" textAnchor="middle">
          m = {Math.round(satMassKg)} kg  ·  h = {Math.round(altitudeKm)} km
        </text>
      </g>

      <text x={viewW - 12} y="22" direction="rtl" fill="#CBD5E1" fontSize="10.5" fontWeight="600" textAnchor="start">
        الأيقونة مكبّرة
      </text>
      <text x={viewW / 2} y={viewH - 12} direction="rtl" fill="#6EE7B7" fontSize="11" fontWeight="600" textAnchor="middle">
        تغيير الكتلة m لا يغيّر السرعة المدارية v
      </text>
    </svg>
  )
}

/**
 * Lesson 5: Kepler's 3rd law — T² = f(r³) linear plot driven by CircularOrbit.
 */
export function OrbitKeplerPlotSvg({ altitudeKm = 2000 }: { altitudeKm?: number }) {
  const viewW = 360
  const viewH = 240
  const originX = 56
  const originY = 190
  const plotW = 268
  const plotH = 142
  const kEarth = CircularOrbit.keplerConstant(EARTH.massKg)
  const rMax = 4.5e7
  const r3Max = rMax ** 3
  const t2Max = kEarth * r3Max * 1.08

  const toX = (r3: number) => originX + (r3 / r3Max) * plotW
  const toY = (t2: number) => originY - (t2 / t2Max) * plotH

  const sampleRadii = [1.5e7, 2.2e7, 3.0e7, 3.8e7, 4.22e7]
  const activeR = EARTH.radiusM + altitudeKm * 1000 * 5.2 // scaled visually across chart range
  const clampedR = Math.min(rMax * 0.96, Math.max(8e6, activeR))
  const activeR3 = clampedR ** 3
  const activeT2 = kEarth * activeR3

  return (
    <svg
      className="plot block max-h-full w-full max-w-full rounded-xl"
      viewBox={`0 0 ${viewW} ${viewH}`}
      role="img"
      aria-label="بيان مربع الدور T² بدلالة مكعب نصف القطر r³"
    >
      <SpaceStars width={viewW} height={viewH} />
      {/* Axes */}
      <line x1={originX} y1={originY} x2={originX + plotW + 10} y2={originY} stroke="#CBD5E1" strokeWidth="1.6" />
      <polygon points={`${originX + plotW + 16},${originY} ${originX + plotW + 8},${originY - 4} ${originX + plotW + 8},${originY + 4}`} fill="#CBD5E1" />
      <line x1={originX} y1={originY} x2={originX} y2={originY - plotH - 10} stroke="#CBD5E1" strokeWidth="1.6" />
      <polygon points={`${originX},${originY - plotH - 16} ${originX - 4},${originY - plotH - 8} ${originX + 4},${originY - plotH - 8}`} fill="#CBD5E1" />

      {/* Theory line T² = (4π²/GM)·r³ */}
      <line
        x1={originX}
        y1={originY}
        x2={toX(r3Max * 0.98)}
        y2={toY(kEarth * r3Max * 0.98)}
        stroke="#38BDF8"
        strokeWidth="2.8"
      />

      {/* Sample satellite points */}
      {sampleRadii.map((rad, i) => {
        const r3 = rad ** 3
        const t2 = kEarth * r3
        return <circle key={i} cx={toX(r3)} cy={toY(t2)} r="4" fill="#FDE047" />
      })}

      {/* Active highlighted point */}
      <circle cx={toX(activeR3)} cy={toY(activeT2)} r="6.5" fill="#34D399" stroke="#FFFFFF" strokeWidth="1.8" />

      <text x={originX + plotW / 2} y={originY + 26} fill="#CBD5E1" fontSize="11.5" fontWeight="600" textAnchor="middle">
        r³ (m³)
      </text>
      <text x={originX + 10} y={originY - plotH - 4} fill="#CBD5E1" fontSize="11.5" fontWeight="600" textAnchor="start">
        T² (s²)
      </text>
      <text x={originX + 14} y={originY - plotH + 22} fill="#7DD3FC" fontSize="11.5" fontWeight="700" textAnchor="start">
        T²/r³ = 4π²/(GM)
      </text>
    </svg>
  )
}

/**
 * Lesson 6: Geocentric vs Heliocentric reference frame switcher.
 * Solar-system view explicitly carries "ليس بالمقياس".
 */
export function OrbitFramesSvg({ helioView = false }: { helioView?: boolean }) {
  const viewW = 360
  const viewH = 240
  const cx = 180
  const cy = 122

  return (
    <svg
      className="stage block max-h-full w-full max-w-full rounded-xl"
      viewBox={`0 0 ${viewW} ${viewH}`}
      role="img"
      aria-label={helioView ? "المرجع الهيليومركزي" : "المرجع الجيومركزي"}
    >
      <SpaceStars width={viewW} height={viewH} />

      {/* Reference axes */}
      <line x1={cx - 108} y1={cy} x2={cx + 108} y2={cy} stroke="#475569" strokeWidth="1" strokeDasharray="4 4" />
      <line x1={cx} y1={cy - 86} x2={cx} y2={cy + 86} stroke="#475569" strokeWidth="1" strokeDasharray="4 4" />

      {helioView ? (
        <g>
          {/* Sun at center */}
          <circle cx={cx} cy={cy} r="28" fill="#F59E0B" />
          <circle cx={cx} cy={cy} r="36" fill="#FDE047" opacity="0.22" />
          <text x={cx} y={cy + 4} fill="#0F172A" fontSize="11" fontWeight="700" textAnchor="middle">الشمس</text>
          {/* Planet orbits */}
          <circle cx={cx} cy={cy} r="62" fill="none" stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="4 3" />
          <circle cx={cx} cy={cy} r="94" fill="none" stroke="#38BDF8" strokeWidth="1.8" />
          {/* Earth on outer ring */}
          <circle cx={cx + 94} cy={cy} r="8" fill="#2563EB" stroke="#93C5FD" strokeWidth="1.5" />
          <circle cx={cx - 44} cy={cy - 44} r="5.5" fill="#FB7185" />
        </g>
      ) : (
        <g>
          <circle cx={cx} cy={cy} r="82" fill="none" stroke="#34D399" strokeWidth="1.8" strokeDasharray="5 4" />
          <ProceduralEarthSvg cx={cx} cy={cy} r={42} idSuffix="frame" />
          {/* Satellite on ring */}
          <circle cx={cx + 82} cy={cy} r="6" fill="#F8FAFC" stroke="#38BDF8" strokeWidth="2" />
        </g>
      )}

      <text x={viewW - 12} y="20" direction="rtl" fill={helioView ? "#FDE047" : "#CBD5E1"} fontSize="11" fontWeight="700" textAnchor="start">
        {helioView ? "ليس بالمقياس" : "الأيقونة مكبّرة"}
      </text>
      <text x={viewW / 2} y={viewH - 14} direction="rtl" fill="#E2E8F0" fontSize="11.5" fontWeight="700" textAnchor="middle">
        {helioView ? "المرجع الهيليومركزي: مركزه الشمس" : "المرجع الجيومركزي: مركزه الأرض"}
      </text>
    </svg>
  )
}

/**
 * Lesson 7: Geostationary satellite — equatorial plane vs inclined drift.
 */
export function OrbitGeostationarySvg({ equatorialPlane = true }: { equatorialPlane?: boolean }) {
  const viewW = 360
  const viewH = 240
  const cx = 180
  const cy = 122

  return (
    <svg
      className="stage block max-h-full w-full max-w-full rounded-xl"
      viewBox={`0 0 ${viewW} ${viewH}`}
      role="img"
      aria-label="شروط القمر الجيومستقر في مستوى خط الاستواء"
    >
      <SpaceStars width={viewW} height={viewH} />
      {/* Equatorial ring */}
      <ellipse cx={cx} cy={cy} rx="122" ry="26" fill="none" stroke="#34D399" strokeWidth="2" strokeDasharray="5 4" />

      {/* Inclined ring when condition is broken */}
      {!equatorialPlane && (
        <ellipse
          cx={cx}
          cy={cy}
          rx="122"
          ry="34"
          fill="none"
          stroke="#FB7185"
          strokeWidth="2.4"
          transform={`rotate(-26 ${cx} ${cy})`}
        />
      )}

      <ProceduralEarthSvg cx={cx} cy={cy} r={44} idSuffix="geo" />

      {/* Satellite */}
      <circle
        cx={equatorialPlane ? cx + 122 : cx + 108}
        cy={equatorialPlane ? cy : cy - 52}
        r="6"
        fill="#F8FAFC"
        stroke={equatorialPlane ? "#34D399" : "#FB7185"}
        strokeWidth="2"
      />

      <text x={viewW - 12} y="20" direction="rtl" fill="#CBD5E1" fontSize="10.5" fontWeight="600" textAnchor="start">
        الأيقونة مكبّرة
      </text>
      <text
        x={viewW / 2}
        y={viewH - 14}
        direction="rtl"
        fill={equatorialPlane ? "#6EE7B7" : "#FDA4AF"}
        fontSize="11.5"
        fontWeight="700"
        textAnchor="middle"
      >
        {equatorialPlane
          ? "في مستوى خط الاستواء + نفس الجهة + T ≈ 24 h"
          : "مدار مائل: ينجرف القمر شمالاً وجنوباً!"}
      </text>
    </svg>
  )
}

/**
 * Lesson 8: Kepler's 1st & 2nd laws — equal-time swept areas on an ellipse.
 */
export function OrbitEllipseAreasSvg({ eccentricity = 0.4 }: { eccentricity?: number }) {
  const viewW = 360
  const viewH = 240
  const e = Math.max(0.05, Math.min(0.65, eccentricity))
  const aPx = 104
  const bPx = aPx * Math.sqrt(1 - e * e)
  const cPx = aPx * e
  const centerX = 180
  const centerY = 122
  const focusX = centerX + cPx // Central body at right focus (periapsis on right)
  const focusY = centerY

  const pointAt = (E: number) => ({
    x: centerX + aPx * Math.cos(E),
    y: centerY - bPx * Math.sin(E),
  })

  // Sector near periapsis (short wide arc)
  const pA = pointAt(-0.42)
  const pB = pointAt(0.42)
  // Sector near apoapsis (long narrow arc)
  const qA = pointAt(Math.PI - 0.16)
  const qB = pointAt(Math.PI + 0.16)

  const vpRatio = (1 + e) / (1 - e)

  return (
    <svg
      className="stage block max-h-full w-full max-w-full rounded-xl"
      viewBox={`0 0 ${viewW} ${viewH}`}
      role="img"
      aria-label="قانون المساحات لكبلر على مدار إهليلجي"
    >
      <SpaceStars width={viewW} height={viewH} />

      {/* Equal-time sectors */}
      <path
        d={`M ${focusX} ${focusY} L ${pA.x.toFixed(1)} ${pA.y.toFixed(1)} L ${pB.x.toFixed(1)} ${pB.y.toFixed(1)} Z`}
        fill="#34D399"
        opacity="0.34"
      />
      <path
        d={`M ${focusX} ${focusY} L ${qA.x.toFixed(1)} ${qA.y.toFixed(1)} L ${qB.x.toFixed(1)} ${qB.y.toFixed(1)} Z`}
        fill="#FBBF24"
        opacity="0.34"
      />

      {/* Ellipse path */}
      <ellipse cx={centerX} cy={centerY} rx={aPx} ry={bPx} fill="none" stroke="#38BDF8" strokeWidth="2.2" />

      {/* Central body at focus */}
      <circle cx={focusX} cy={focusY} r="14" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.5" />

      {/* Empty focus marker */}
      <circle cx={centerX - cPx} cy={centerY} r="3" fill="#64748B" />

      <text x={centerX + aPx + 10} y={centerY + 4} direction="rtl" fill="#6EE7B7" fontSize="11" fontWeight="700" textAnchor="end">
        حضيض
      </text>
      <text x={centerX - aPx - 10} y={centerY + 4} direction="rtl" fill="#FDE68A" fontSize="11" fontWeight="700" textAnchor="start">
        أوج
      </text>

      <g transform="translate(14, 14)">
        <rect x="0" y="0" width="184" height="26" rx="8" fill="rgba(15, 23, 42, 0.85)" stroke="rgba(148, 163, 184, 0.3)" />
        <text x="92" y="17" fill="#E2E8F0" fontSize="11" fontWeight="700" textAnchor="middle">
          e = {formatPlainNumber(e, 2)}  ·  vₚ/vₐ = {formatPlainNumber(vpRatio, 2)}
        </text>
      </g>

      <text x={viewW / 2} y={viewH - 12} direction="rtl" fill="#E2E8F0" fontSize="11" fontWeight="600" textAnchor="middle">
        المساحتان متساويتان في نفس الزمن: أسرع قرب الحضيض
      </text>
    </svg>
  )
}
