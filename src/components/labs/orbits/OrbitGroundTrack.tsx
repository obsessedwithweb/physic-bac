import { CheckCircle2Icon, XCircleIcon } from "lucide-react"
import { useMemo } from "react"

import {
  evaluateGeostationary,
  sampleGroundTrack,
  subSatellitePoint,
} from "@/engine/physics/ground-track"
import type { CelestialBody, OrbitSimulationResult } from "@/engine/physics/orbits"
import { cn } from "@/lib/utils"

interface OrbitGroundTrackProps {
  sim: OrbitSimulationResult
  body: CelestialBody
  simTimeS: number
  inclinationDeg: number
  prograde: boolean
}

const W = 520
const H = 260
const PAD_L = 42
const PAD_R = 16
const PAD_T = 24
const PAD_B = 28
const MAP_W = W - PAD_L - PAD_R
const MAP_H = H - PAD_T - PAD_B

function lonToX(lonDeg: number): number {
  return PAD_L + ((lonDeg + 180) / 360) * MAP_W
}

function latToY(latDeg: number): number {
  return PAD_T + ((90 - latDeg) / 180) * MAP_H
}

/**
 * Earth-fixed ground-track projection (equirectangular map).
 * Shows the exact sub-satellite point and accumulated track driven by the same
 * simulation clock as the orbital viewport.
 */
export function OrbitGroundTrack({
  sim,
  body,
  simTimeS,
  inclinationDeg,
  prograde,
}: OrbitGroundTrackProps) {
  const geo = useMemo(
    () =>
      evaluateGeostationary({
        body,
        isNearCircular: sim.outcome === "circle",
        periodS: sim.elements.periodS,
        inclinationDeg,
        prograde,
      }),
    [body, sim.outcome, sim.elements.periodS, inclinationDeg, prograde]
  )

  const trackDurationS = useMemo(() => {
    if (body.rotationPeriodS > 0 && sim.elements.periodS) {
      return Math.max(body.rotationPeriodS, sim.elements.periodS)
    }
    return Math.max(sim.durationS, 3600)
  }, [body.rotationPeriodS, sim.elements.periodS, sim.durationS])

  const trackPoints = useMemo(() => {
    if (!geo.applicable) return []
    const endT = Math.min(Math.max(simTimeS, 0), trackDurationS)
    const sampleEnd = Math.max(endT, Math.min(trackDurationS, 0))
    if (sampleEnd <= 0) {
      const s0 = sim.stateAt(0)
      return [subSatellitePoint(s0.x, s0.y, 0, inclinationDeg, body.rotationPeriodS)]
    }
    return sampleGroundTrack(
      sim.stateAt,
      0,
      sampleEnd,
      140,
      inclinationDeg,
      body.rotationPeriodS
    )
  }, [geo.applicable, sim, simTimeS, trackDurationS, inclinationDeg, body.rotationPeriodS])

  const fullPreviewPoints = useMemo(() => {
    if (!geo.applicable) return []
    return sampleGroundTrack(
      sim.stateAt,
      0,
      trackDurationS,
      180,
      inclinationDeg,
      body.rotationPeriodS
    )
  }, [geo.applicable, sim, trackDurationS, inclinationDeg, body.rotationPeriodS])

  const currentPt = useMemo(() => {
    const s = sim.stateAt(Math.max(0, Math.min(sim.durationS, simTimeS)))
    return subSatellitePoint(s.x, s.y, simTimeS, inclinationDeg, body.rotationPeriodS)
  }, [sim, simTimeS, inclinationDeg, body.rotationPeriodS])

  // Split path segments at ±180° antimeridian wraps so lines never jump across map
  const buildPath = (pts: typeof trackPoints) => {
    if (pts.length < 2) return ""
    let d = ""
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i]
      const x = lonToX(p.lonDeg)
      const y = latToY(p.latDeg)
      if (i === 0 || Math.abs(p.lonDeg - pts[i - 1].lonDeg) > 120) {
        d += `M${x.toFixed(1)},${y.toFixed(1)} `
      } else {
        d += `L${x.toFixed(1)},${y.toFixed(1)} `
      }
    }
    return d
  }

  const algX = lonToX(3.05) // Algiers ~ 3°E, 36.7°N (shifted relative to meridian 0° for visibility)
  const algY = latToY(36.7)
  const cx = lonToX(currentPt.lonDeg)
  const cy = latToY(currentPt.latDeg)

  return (
    <div
      data-testid="ground-track-view"
      className="flex h-full w-full flex-col justify-between gap-1.5 rounded-2xl border border-slate-700/80 bg-[#060B18] p-2"
    >
      <div className="relative min-h-0 flex-1">
        <svg
          className="stage block h-full w-full"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="المسار الأرضي للقمر الصناعي في المرجع المرتبط بالأرض"
        >
          <rect
            x={PAD_L}
            y={PAD_T}
            width={MAP_W}
            height={MAP_H}
            fill="#0A1931"
            stroke="#334155"
            strokeWidth="1.2"
          />

          {/* Latitude/longitude grid */}
          {[-60, -30, 0, 30, 60].map((lat) => (
            <g key={`lat-${lat}`}>
              <line
                x1={PAD_L}
                y1={latToY(lat)}
                x2={W - PAD_R}
                y2={latToY(lat)}
                stroke={lat === 0 ? "#34D399" : "#1E293B"}
                strokeWidth={lat === 0 ? 1.4 : 1}
                strokeDasharray={lat === 0 ? "5 4" : undefined}
                opacity={lat === 0 ? 0.75 : 0.9}
              />
              <text
                x={PAD_L - 6}
                y={latToY(lat) + 3.5}
                fill="#94A3B8"
                fontSize="10"
                textAnchor="end"
              >
                {lat}°
              </text>
            </g>
          ))}
          {[-120, -60, 0, 60, 120].map((lon) => (
            <g key={`lon-${lon}`}>
              <line
                x1={lonToX(lon)}
                y1={PAD_T}
                x2={lonToX(lon)}
                y2={H - PAD_B}
                stroke="#1E293B"
                strokeWidth="1"
              />
              <text
                x={lonToX(lon)}
                y={H - PAD_B + 14}
                fill="#94A3B8"
                fontSize="10"
                textAnchor="middle"
              >
                {lon}°
              </text>
            </g>
          ))}

          {/* Equator label */}
          <text
            x={W - PAD_R - 6}
            y={latToY(0) - 5}
            direction="rtl"
            fill="#6EE7B7"
            fontSize="10"
            fontWeight="700"
            textAnchor="start"
          >
            خط الاستواء
          </text>

          {/* Simplified schematic Algeria marker */}
          <circle cx={algX} cy={algY} r="4" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1" />
          <text
            x={algX + 8}
            y={algY + 3.5}
            direction="rtl"
            fill="#FDE68A"
            fontSize="10"
            fontWeight="700"
            textAnchor="end"
          >
            الجزائر (36°)
          </text>

          {/* Full predicted ground track (subtle dashed) */}
          {fullPreviewPoints.length > 1 && (
            <path
              d={buildPath(fullPreviewPoints)}
              fill="none"
              stroke={geo.isGeostationary ? "#34D399" : "#38BDF8"}
              strokeWidth="1.4"
              strokeDasharray="4 4"
              opacity="0.38"
            />
          )}

          {/* Accumulated ground track up to current simulation time */}
          {trackPoints.length > 1 && (
            <path
              d={buildPath(trackPoints)}
              fill="none"
              stroke={geo.isGeostationary ? "#34D399" : "#FB7185"}
              strokeWidth="2.4"
              opacity="0.92"
            />
          )}

          {/* Live sub-satellite point */}
          <circle
            cx={cx}
            cy={cy}
            r="6"
            fill={geo.isGeostationary ? "#34D399" : "#38BDF8"}
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <text
            x={PAD_L + 4}
            y={15}
            fill="#CBD5E1"
            fontSize="10.5"
            fontWeight="700"
            textAnchor="start"
          >
            lat={currentPt.latDeg.toFixed(1)}° · lon={currentPt.lonDeg.toFixed(1)}°
          </text>
          <text
            x={W - PAD_R}
            y={15}
            direction="rtl"
            fill="#94A3B8"
            fontSize="10"
            fontWeight="600"
            textAnchor="start"
          >
            إسقاط تخطيطي
          </text>
        </svg>
      </div>

      {/* Three geostationary condition checklist */}
      {geo.applicable ? (
        <div
          data-testid="geo-conditions-strip"
          className="flex flex-wrap items-center justify-between gap-1.5 rounded-xl border border-slate-800 bg-slate-900/90 px-2.5 py-1.5 text-xs font-bold"
        >
          <ConditionPill ok={geo.equatorialOk} label="مستوى الاستواء" />
          <ConditionPill ok={geo.progradeOk} label="نفس جهة الأرض" />
          <ConditionPill ok={geo.circularOk && geo.periodOk} label="دائري و T ≈ T_sid" />
          <span
            className={cn(
              "rounded-full border px-2 py-0.5",
              geo.isGeostationary
                ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                : "border-rose-400/45 bg-rose-500/15 text-rose-200"
            )}
          >
            {geo.isGeostationary ? "نقطة ثابتة (جيومستقر)" : "ينجرف على السطح"}
          </span>
        </div>
      ) : (
        <p className="text-center text-xs font-semibold text-amber-300">
          لا يملك هذا الجسم فترة دوران محددة في النموذج الحالي.
        </p>
      )}
    </div>
  )
}

function ConditionPill({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5",
        ok
          ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-200"
          : "border-slate-700 bg-slate-800 text-slate-300"
      )}
    >
      {ok ? (
        <CheckCircle2Icon className="size-3.5 text-emerald-300" aria-hidden="true" />
      ) : (
        <XCircleIcon className="size-3.5 text-rose-400" aria-hidden="true" />
      )}
      <span>{label}</span>
    </span>
  )
}
