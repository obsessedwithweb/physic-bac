import type { SceneRef } from "@/engine/diagnose"
import {
  VerticalMotion,
  type VerticalMotionParams,
} from "@/engine/physics/vertical-motion"
import { formatPlainNumber } from "@/engine/units"

interface FallStageProps {
  params: VerticalMotionParams
  t: number
  highlights: SceneRef[]
  showForces?: boolean
  showAxis?: boolean
}

export function FallStage({
  params,
  t,
  highlights,
  showForces = true,
  showAxis = true,
}: FallStageProps) {
  const state = VerticalMotion.state(t, params)
  const forces = VerticalMotion.forces(t, params)
  const weight = params.m * params.g

  const isHL = (ref: SceneRef) => highlights.includes(ref)
  const bodyY = Math.min(200, Math.max(76, 76 + (state.x / 60) * 124))
  const scalePx = 56 / Math.max(weight, 1)

  const pForce = forces.find((f) => f.id === "P")
  const fForce = forces.find((f) => f.id === "f")
  const pLen = pForce
    ? Math.min(72, Math.max(24, Math.abs(pForce.vector.y) * scalePx))
    : 0
  const fLen = fForce ? Math.min(72, Math.abs(fForce.vector.y) * scalePx) : 0

  return (
    <div className="rounded-md border border-border bg-exam-paper p-2.5">
      <svg
        className="stage mx-auto block h-auto w-full max-w-sm"
        viewBox="0 0 280 270"
        role="img"
        aria-label="مشهد سقوط المظلي مع الأشعة والمحور Oz"
      >
        <rect x="0" y="0" width="280" height="270" fill="var(--exam-paper)" />

        {/* Ground reference indicator */}
        <line
          x1="24"
          y1="244"
          x2="256"
          y2="244"
          stroke={isHL("frame-ground") ? "var(--primary)" : "#57534e"}
          strokeWidth={isHL("frame-ground") ? 3 : 2}
        />
        <text
          x="140"
          y="262"
          fill={isHL("frame-ground") ? "var(--primary)" : "#44403c"}
          fontSize="11"
          fontFamily="IBM Plex Sans Arabic, sans-serif"
          direction="rtl"
          textAnchor="middle"
        >
          المرجع السطحي الأرضي
        </text>

        {/* Downward Oz axis */}
        {showAxis && (
          <g>
            <line
              x1="54"
              y1="24"
              x2="54"
              y2="232"
              stroke={isHL("axis-oz") ? "var(--primary)" : "#1c1917"}
              strokeWidth={isHL("axis-oz") ? 2.6 : 1.6}
            />
            <polygon
              points="54,238 49,226 59,226"
              fill={isHL("axis-oz") ? "var(--primary)" : "#1c1917"}
            />
            <text
              x="44"
              y="228"
              fill="#1c1917"
              fontSize="12"
              fontFamily="IBM Plex Sans Arabic, sans-serif"
              textAnchor="end"
            >
              z
            </text>
            <circle cx="54" cy="40" r="3" fill="#1c1917" />
            <text
              x="44"
              y="44"
              fill="#1c1917"
              fontSize="11"
              fontFamily="IBM Plex Sans Arabic, sans-serif"
              textAnchor="end"
            >
              O
            </text>
          </g>
        )}

        {/* Parachutist + canopy */}
        <g transform={`translate(150, ${bodyY})`}>
          {isHL("system-body") && (
            <circle
              cx="0"
              cy="-6"
              r="34"
              fill="none"
              stroke="var(--primary)"
              strokeWidth="2.5"
              strokeDasharray="5 4"
            />
          )}
          {/* Canopy */}
          <path
            d="M -26 -24 A 26 20 0 0 1 26 -24 Z"
            fill="#e7e5e4"
            stroke="#1c1917"
            strokeWidth="1.6"
          />
          <line
            x1="-22"
            y1="-24"
            x2="-4"
            y2="-4"
            stroke="#44403c"
            strokeWidth="1"
          />
          <line
            x1="0"
            y1="-24"
            x2="0"
            y2="-4"
            stroke="#44403c"
            strokeWidth="1"
          />
          <line
            x1="22"
            y1="-24"
            x2="4"
            y2="-4"
            stroke="#44403c"
            strokeWidth="1"
          />
          {/* Body (center of mass G) */}
          <circle cx="0" cy="0" r="7" fill="#1c1917" />
          <text
            x="14"
            y="4"
            fill="#1c1917"
            fontSize="11"
            fontWeight="600"
            fontFamily="IBM Plex Sans Arabic, sans-serif"
          >
            G
          </text>

          {/* Weight force P (downward, red) */}
          {showForces && pForce && (
            <g>
              <line
                x1="0"
                y1="0"
                x2="0"
                y2={pLen}
                stroke="#b91c1c"
                strokeWidth={isHL("force-P") ? 4 : 2.8}
              />
              <polygon
                points={`0,${pLen + 6} -5,${pLen - 4} 5,${pLen - 4}`}
                fill="#b91c1c"
              />
              <text
                x="11"
                y={pLen}
                fill="#b91c1c"
                fontSize="13"
                fontWeight="700"
                fontFamily="IBM Plex Sans Arabic, sans-serif"
              >
                P
              </text>
            </g>
          )}

          {/* Drag force f (upward when falling, orange) */}
          {showForces && fForce && fLen > 3 && (
            <g>
              <line
                x1="-2"
                y1="0"
                x2="-2"
                y2={-fLen}
                stroke="#c2410c"
                strokeWidth={isHL("force-f") ? 4 : 2.8}
              />
              <polygon
                points={`-2,${-fLen - 6} -7,${-fLen + 4} 3,${-fLen + 4}`}
                fill="#c2410c"
              />
              <text
                x="-14"
                y={-fLen + 4}
                fill="#c2410c"
                fontSize="13"
                fontWeight="700"
                textAnchor="end"
                fontFamily="IBM Plex Sans Arabic, sans-serif"
              >
                f
              </text>
            </g>
          )}

          {/* Highlight when student wrongly selects buoyancy Π */}
          {isHL("force-Pi") && (
            <text
              x="-16"
              y="-36"
              fill="#0f766e"
              fontSize="11"
              fontWeight="700"
              direction="rtl"
              textAnchor="end"
              fontFamily="IBM Plex Sans Arabic, sans-serif"
            >
              Π مهملة
            </text>
          )}
        </g>

        {/* Live state readout on light paper */}
        <g
          fill="#292524"
          fontSize="11"
          fontFamily="IBM Plex Sans Arabic, sans-serif"
        >
          <text x="264" y="24" textAnchor="end">
            t = {formatPlainNumber(t, 2)} s
          </text>
          <text x="264" y="42" textAnchor="end" fill="#15803d">
            v = {formatPlainNumber(state.v, 3)} m/s
          </text>
          <text x="264" y="60" textAnchor="end" fill="#be185d">
            a = {formatPlainNumber(state.a, 3)} m/s²
          </text>
        </g>
      </svg>
    </div>
  )
}
