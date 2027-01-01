import type { OrbitLabSnapshot } from "@/engine/missions/orbits"
import type { OrbitOutcome } from "@/engine/physics/orbits"

export type OrbitPointerMode =
  | "idle"
  | "pan"
  | "launch-vector"
  | "pinch"
  | "timeline-seek"

export type OrbitFrameMode = "inertial" | "earth-fixed"

export interface OrbitLayerVisibility {
  orbitPath: boolean
  historyTrail: boolean
  equalTimeMarkers: boolean
  positionVector: boolean
  velocityVector: boolean
  gravityForceVector: boolean
  gravityAccelerationVector: boolean
  componentVectors: boolean
  apsisMarkers: boolean
  referenceCircle: boolean
  sweptAreas: boolean
}

export const DEFAULT_LAYER_VISIBILITY: OrbitLayerVisibility = {
  orbitPath: true,
  historyTrail: true,
  equalTimeMarkers: true,
  positionVector: false,
  velocityVector: true,
  gravityForceVector: false,
  gravityAccelerationVector: true,
  componentVectors: false,
  apsisMarkers: true,
  referenceCircle: false,
  sweptAreas: false,
}

export interface OrbitSavedRun {
  id: string
  label: string
  color: string
  dash?: string
  config: OrbitLabSnapshot
  createdAt: number
  visible: boolean
}

export const SAVED_RUN_PALETTE = [
  { color: "#F59E0B", dash: "6 3" },
  { color: "#A78BFA", dash: "3 3" },
  { color: "#2DD4BF", dash: "8 3 2 3" },
  { color: "#FB7185", dash: "4 2" },
  { color: "#E2E8F0", dash: "2 3" },
] as const

export const OUTCOME_META: Record<
  OrbitOutcome,
  { text: string; cls: string; dotCls: string }
> = {
  impact: {
    text: "يسقط",
    cls: "bg-rose-500/20 text-rose-200 border-rose-400/45",
    dotCls: "bg-rose-400",
  },
  circle: {
    text: "مدار دائري",
    cls: "bg-emerald-500/20 text-emerald-200 border-emerald-400/45",
    dotCls: "bg-emerald-400",
  },
  ellipse: {
    text: "مدار إهليلجي",
    cls: "bg-amber-500/20 text-amber-200 border-amber-400/45",
    dotCls: "bg-amber-400",
  },
  escape: {
    text: "يفلت",
    cls: "bg-violet-500/20 text-violet-200 border-violet-400/45",
    dotCls: "bg-violet-400",
  },
}

export const CLASSIFICATION_LABELS_AR: Record<string, string> = {
  impact: "اصطدام بالسطح",
  circular: "دائري تماماً",
  elliptic: "إهليلجي",
  parabolic: "مكافئ (إفلات)",
  hyperbolic: "زائدي (إفلات)",
  radial: "سقوط/ابتعاد مستقيم",
  invalid: "إعداد غير صالح",
}

export const TIME_SPEEDS = [0.25, 0.5, 1, 2, 5, 10] as const

/** Builds a pure physics fingerprint (excludes camera, layers, playback speed). */
export function buildPhysicsFingerprint(cfg: {
  bodyId: string
  altitudeKm: number
  launchSpeedKms: number
  directionDeg: number
  prograde: boolean
  inclinationDeg: number
}): string {
  return [
    cfg.bodyId,
    cfg.altitudeKm.toFixed(1),
    cfg.launchSpeedKms.toFixed(3),
    cfg.directionDeg.toFixed(1),
    cfg.prograde ? "P" : "R",
    cfg.inclinationDeg.toFixed(1),
  ].join("|")
}

export function formatSimDuration(seconds: number): string {
  if (!Number.isFinite(seconds)) return "غير معرّف"
  const abs = Math.abs(seconds)
  const sign = seconds < 0 ? "-" : ""
  if (abs < 120) return `${sign}${Math.round(abs)} s`
  if (abs < 7200) return `${sign}${(abs / 60).toFixed(1).replace(".", ",")} min`
  if (abs < 172800) return `${sign}${(abs / 3600).toFixed(2).replace(".", ",")} h`
  return `${sign}${(abs / 86400).toFixed(2).replace(".", ",")} d`
}
