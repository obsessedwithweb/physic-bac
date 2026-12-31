import { formatPlainNumber } from "@/engine/units"

export type OrbitExamDiagramKind =
  | {
      type: "circular"
      bodyLabel: string
      satLabel: string
      radiusLabel?: string
      altitudeLabel?: string
      showVelocity?: boolean
      showForce?: boolean
      captionAr?: string
    }
  | {
      type: "ellipse"
      bodyLabel: string
      rpLabel: string
      raLabel: string
      captionAr?: string
    }
  | {
      type: "multi-moon"
      bodyLabel: string
      moons: string[]
      captionAr?: string
    }

/**
 * Forced-light exam schematic SVGs (var(--exam-paper)) for satellite exams.
 * Stays calm and light in both light and dark themes per satellites-brief.md §2.2.
 */
export function OrbitExamDiagram({ diagram }: { diagram: OrbitExamDiagramKind }) {
  if (diagram.type === "ellipse") {
    return (
      <svg
        className="stage block max-h-full w-full max-w-full rounded-lg border border-slate-300 bg-exam-paper"
        viewBox="0 0 360 220"
        role="img"
        aria-label="مخطط مدار إهليلجي مع الحضيض والأوج"
      >
        <rect x="0" y="0" width="360" height="220" fill="var(--exam-paper)" />
        {/* Ellipse path */}
        <ellipse
          cx="180"
          cy="108"
          rx="126"
          ry="72"
          fill="none"
          stroke="#1E293B"
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        {/* Major axis */}
        <line x1="40" y1="108" x2="320" y2="108" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="3 3" />
        {/* Focus with central body */}
        <circle cx="236" cy="108" r="18" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2" />
        <text x="236" y="112" direction="rtl" fill="#0F172A" fontSize="11" fontWeight="700" textAnchor="middle">
          {diagram.bodyLabel}
        </text>
        {/* Empty focus */}
        <circle cx="124" cy="108" r="3" fill="#64748B" />
        {/* Periapsis point (right) */}
        <circle cx="306" cy="108" r="5.5" fill="#0F766E" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x="316" y="100" direction="rtl" fill="#0F766E" fontSize="11" fontWeight="700" textAnchor="end">
          الحضيض
        </text>
        <text x="272" y="132" fill="#0F766E" fontSize="10.5" fontWeight="700" textAnchor="middle">
          {diagram.rpLabel}
        </text>
        {/* Apoapsis point (left) */}
        <circle cx="54" cy="108" r="5.5" fill="#B45309" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x="44" y="100" direction="rtl" fill="#B45309" fontSize="11" fontWeight="700" textAnchor="start">
          الأوج
        </text>
        <text x="142" y="128" fill="#B45309" fontSize="10.5" fontWeight="700" textAnchor="middle">
          {diagram.raLabel}
        </text>
        {/* Velocity arrows (longer at periapsis) */}
        <line x1="306" y1="108" x2="306" y2="62" stroke="#0F766E" strokeWidth="2.4" />
        <polygon points="306,56 302,64 310,64" fill="#0F766E" />
        <line x1="54" y1="108" x2="54" y2="132" stroke="#B45309" strokeWidth="2.4" />
        <polygon points="54,138 50,130 58,130" fill="#B45309" />
        {diagram.captionAr && (
          <text x="180" y="204" direction="rtl" fill="#334155" fontSize="11" fontWeight="600" textAnchor="middle">
            {diagram.captionAr}
          </text>
        )}
      </svg>
    )
  }

  if (diagram.type === "multi-moon") {
    const radii = [56, 82, 108].slice(0, Math.max(1, diagram.moons.length))
    return (
      <svg
        className="stage block max-h-full w-full max-w-full rounded-lg border border-slate-300 bg-exam-paper"
        viewBox="0 0 360 220"
        role="img"
        aria-label="مخطط أقمار تدور حول جسم مركزي"
      >
        <rect x="0" y="0" width="360" height="220" fill="var(--exam-paper)" />
        {radii.map((r, i) => {
          const ang = -0.35 + i * 1.1
          const mx = 180 + r * Math.cos(ang)
          const my = 104 + r * Math.sin(ang) * 0.72
          return (
            <g key={i}>
              <ellipse cx="180" cy="104" rx={r} ry={r * 0.72} fill="none" stroke="#64748B" strokeWidth="1.5" strokeDasharray="4 3" />
              <circle cx={mx} cy={my} r="5.5" fill="#4338CA" stroke="#FFFFFF" strokeWidth="1.5" />
              <text x={mx + 9} y={my + 4} fill="#1E293B" fontSize="10.5" fontWeight="700" textAnchor="start">
                {diagram.moons[i] ?? `S${i + 1}`}
              </text>
            </g>
          )
        })}
        <circle cx="180" cy="104" r="22" fill="#FEF3C7" stroke="#B45309" strokeWidth="2" />
        <text x="180" y="108" direction="rtl" fill="#0F172A" fontSize="11" fontWeight="700" textAnchor="middle">
          {diagram.bodyLabel}
        </text>
        {diagram.captionAr && (
          <text x="180" y="204" direction="rtl" fill="#334155" fontSize="11" fontWeight="600" textAnchor="middle">
            {diagram.captionAr}
          </text>
        )}
      </svg>
    )
  }

  // Default: circular orbit schematic
  const cx = 180
  const cy = 108
  const bodyR = 32
  const orbitR = 78
  const satX = cx + orbitR
  const satY = cy

  return (
    <svg
      className="stage block max-h-full w-full max-w-full rounded-lg border border-slate-300 bg-exam-paper"
      viewBox="0 0 360 220"
      role="img"
      aria-label="مخطط قمر صناعي في مدار دائري"
    >
      <rect x="0" y="0" width="360" height="220" fill="var(--exam-paper)" />
      {/* Orbit circle */}
      <circle cx={cx} cy={cy} r={orbitR} fill="none" stroke="#334155" strokeWidth="1.8" strokeDasharray="5 4" />
      {/* Radius line */}
      <line x1={cx} y1={cy} x2={satX} y2={satY} stroke="#64748B" strokeWidth="1.4" strokeDasharray="3 3" />
      {/* Central body */}
      <circle cx={cx} cy={cy} r={bodyR} fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2" />
      <text x={cx} y={cy + 4} direction="rtl" fill="#0F172A" fontSize="11.5" fontWeight="700" textAnchor="middle">
        {diagram.bodyLabel}
      </text>
      {/* Force vector toward center */}
      {diagram.showForce !== false && (
        <g>
          <line x1={satX} y1={satY} x2={satX - 36} y2={satY} stroke="#BE123C" strokeWidth="2.8" />
          <polygon points={`${satX - 42},${satY} ${satX - 34},${satY - 4.5} ${satX - 34},${satY + 4.5}`} fill="#BE123C" />
          <text x={satX - 24} y={satY - 9} fill="#BE123C" fontSize="11.5" fontWeight="700" textAnchor="middle">
            F
          </text>
        </g>
      )}
      {/* Tangent velocity vector */}
      {diagram.showVelocity !== false && (
        <g>
          <line x1={satX} y1={satY} x2={satX} y2={satY - 40} stroke="#047857" strokeWidth="2.6" />
          <polygon points={`${satX},${satY - 46} ${satX - 4.5},${satY - 38} ${satX + 4.5},${satY - 38}`} fill="#047857" />
          <text x={satX + 12} y={satY - 32} fill="#047857" fontSize="11.5" fontWeight="700" textAnchor="start">
            v
          </text>
        </g>
      )}
      {/* Satellite */}
      <rect x={satX - 6} y={satY - 6} width="12" height="12" rx="3" fill="#4338CA" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x={satX + 12} y={satY + 5} direction="rtl" fill="#1E293B" fontSize="11" fontWeight="700" textAnchor="end">
        {diagram.satLabel}
      </text>
      {(diagram.radiusLabel || diagram.altitudeLabel) && (
        <text x={cx + orbitR * 0.5} y={cy + 26} fill="#334155" fontSize="10.5" fontWeight="600" textAnchor="middle">
          {diagram.altitudeLabel ?? diagram.radiusLabel ?? formatPlainNumber(orbitR, 2)}
        </text>
      )}
      {diagram.captionAr && (
        <text x="180" y="204" direction="rtl" fill="#334155" fontSize="11" fontWeight="600" textAnchor="middle">
          {diagram.captionAr}
        </text>
      )}
    </svg>
  )
}
