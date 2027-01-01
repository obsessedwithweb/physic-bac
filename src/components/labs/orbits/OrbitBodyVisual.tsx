import { ProceduralEarthSvg } from "@/components/lesson/OrbitFigures"
import type { BodyId } from "@/engine/physics/orbits"

interface OrbitBodyVisualProps {
  bodyId: BodyId
  cx: number
  cy: number
  r: number
  /** Rotation angle in radians (used for Earth/planet rotation visualization) */
  rotationRad?: number
  idSuffix?: string
  showAlgeria?: boolean
}

/**
 * Procedural SVG visuals for every body in BODIES.
 * Never loads external imagery; always clearly schematic.
 */
export function OrbitBodyVisual({
  bodyId,
  cx,
  cy,
  r,
  rotationRad = 0,
  idSuffix = "lab",
  showAlgeria = true,
}: OrbitBodyVisualProps) {
  const rotDeg = ((rotationRad * 180) / Math.PI) % 360

  if (bodyId === "earth") {
    return (
      <g>
        <g transform={rotDeg !== 0 ? `rotate(${rotDeg.toFixed(2)} ${cx} ${cy})` : undefined}>
          <ProceduralEarthSvg
            cx={cx}
            cy={cy}
            r={r}
            idSuffix={idSuffix}
            showAlgeria={showAlgeria}
          />
        </g>
        {/* Reference meridian indicator tick rotating with Earth */}
        {Math.abs(rotDeg) > 0.01 && (
          <line
            x1={cx}
            y1={cy}
            x2={cx + Math.sin(rotationRad) * r}
            y2={cy - Math.cos(rotationRad) * r}
            stroke="#FDE047"
            strokeWidth="1.4"
            strokeDasharray="3 2"
            opacity="0.7"
          />
        )}
      </g>
    )
  }

  const clipId = `body-clip-${bodyId}-${idSuffix}`
  const gradId = `body-grad-${bodyId}-${idSuffix}`
  const glowId = `body-glow-${bodyId}-${idSuffix}`

  if (bodyId === "mars") {
    return (
      <g>
        <defs>
          <clipPath id={clipId}>
            <circle cx={cx} cy={cy} r={r} />
          </clipPath>
          <radialGradient id={gradId} cx="35%" cy="32%" r="72%">
            <stop offset="0%" stopColor="#F97316" />
            <stop offset="55%" stopColor="#B45309" />
            <stop offset="100%" stopColor="#451A03" />
          </radialGradient>
        </defs>
        <circle cx={cx} cy={cy} r={r} fill={`url(#${gradId})`} />
        <g clipPath={`url(#${clipId})`} opacity="0.55">
          <ellipse cx={cx - r * 0.25} cy={cy - r * 0.15} rx={r * 0.35} ry={r * 0.2} fill="#7C2D12" />
          <ellipse cx={cx + r * 0.3} cy={cy + r * 0.22} rx={r * 0.3} ry={r * 0.16} fill="#9A3412" />
          <ellipse cx={cx} cy={cy - r * 0.9} rx={r * 0.35} ry={r * 0.16} fill="#FED7AA" opacity="0.6" />
        </g>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#FDBA74" strokeWidth="1" opacity="0.5" />
      </g>
    )
  }

  if (bodyId === "jupiter") {
    return (
      <g>
        <defs>
          <clipPath id={clipId}>
            <circle cx={cx} cy={cy} r={r} />
          </clipPath>
          <radialGradient id={gradId} cx="35%" cy="32%" r="74%">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="65%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#78350F" />
          </radialGradient>
        </defs>
        <circle cx={cx} cy={cy} r={r} fill={`url(#${gradId})`} />
        <g clipPath={`url(#${clipId})`} opacity="0.72">
          <rect x={cx - r} y={cy - r * 0.55} width={r * 2} height={r * 0.18} fill="#B45309" />
          <rect x={cx - r} y={cy - r * 0.12} width={r * 2} height={r * 0.22} fill="#FEF3C7" />
          <rect x={cx - r} y={cy + r * 0.28} width={r * 2} height={r * 0.18} fill="#92400E" />
          <ellipse cx={cx + r * 0.24} cy={cy + r * 0.32} rx={r * 0.2} ry={r * 0.11} fill="#C2410C" />
        </g>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#FDE68A" strokeWidth="1" opacity="0.45" />
      </g>
    )
  }

  if (bodyId === "saturn") {
    return (
      <g>
        <defs>
          <clipPath id={clipId}>
            <circle cx={cx} cy={cy} r={r} />
          </clipPath>
          <radialGradient id={gradId} cx="36%" cy="30%" r="74%">
            <stop offset="0%" stopColor="#FEF3C7" />
            <stop offset="65%" stopColor="#CA8A04" />
            <stop offset="100%" stopColor="#713F12" />
          </radialGradient>
        </defs>
        {/* Back ring (schematic only) */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={r * 1.95}
          ry={r * 0.52}
          fill="none"
          stroke="#E7CFA0"
          strokeWidth={Math.max(2.5, r * 0.18)}
          opacity="0.42"
          transform={`rotate(-14 ${cx} ${cy})`}
        />
        <circle cx={cx} cy={cy} r={r} fill={`url(#${gradId})`} />
        <g clipPath={`url(#${clipId})`} opacity="0.5">
          <rect x={cx - r} y={cy - r * 0.38} width={r * 2} height={r * 0.16} fill="#A16207" />
          <rect x={cx - r} y={cy + r * 0.12} width={r * 2} height={r * 0.18} fill="#FEF9C3" />
        </g>
        <ellipse
          cx={cx}
          cy={cy}
          rx={r * 1.95}
          ry={r * 0.52}
          fill="none"
          stroke="#FDE68A"
          strokeWidth={Math.max(1.2, r * 0.08)}
          opacity="0.5"
          transform={`rotate(-14 ${cx} ${cy})`}
          strokeDasharray={`${(r * 6).toFixed(1)} ${(r * 6).toFixed(1)}`}
        />
      </g>
    )
  }

  // Sun
  return (
    <g>
      <defs>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="45%" stopColor="#FBBF24" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={gradId} cx="42%" cy="38%" r="65%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r * 1.42} fill={`url(#${glowId})`} />
      <circle cx={cx} cy={cy} r={r} fill={`url(#${gradId})`} />
    </g>
  )
}
