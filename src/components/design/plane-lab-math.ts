/**
 * Temporary pure-TS kinematics helper for Stage A /design/ plane lab preview.
 * Stage B replaces this with the full tested `src/engine/physics/plane.ts` model.
 * Zero React, zero DOM.
 */

export type SurfaceId = "ice" | "wood" | "rubber"

export interface SurfaceSpec {
  id: SurfaceId
  labelAr: string
  /** Constant kinetic/max-static friction force in Newtons for the demo crate */
  frictionN: number
}

export const PLANE_SURFACES: SurfaceSpec[] = [
  { id: "ice", labelAr: "جليد", frictionN: 0 },
  { id: "wood", labelAr: "خشب", frictionN: 4 },
  { id: "rubber", labelAr: "مطاط", frictionN: 12 },
]

export interface PlaneLabParams {
  /** Inclination angle in degrees (10..45) */
  angleDeg: number
  /** Crate mass in kg */
  massKg: number
  /** Gravity in m/s² */
  g: number
  /** Max friction force in Newtons for the chosen surface */
  frictionMaxN: number
  /** Total incline length in metres */
  lengthM: number
}

export interface PlaneLabState {
  t: number
  /** Position along the incline from the top start point (metres) */
  x: number
  /** Speed along the incline down-slope (m/s) */
  v: number
  /** Acceleration along the incline down-slope (m/s²) */
  a: number
  /** Whether the crate is held still by static friction */
  isStatic: boolean
  /** Weight magnitude P = m·g (N) */
  P: number
  /** Weight component along the slope P_x = m·g·sin(α) (N) */
  Px: number
  /** Weight component perpendicular to slope P_y = m·g·cos(α) (N) */
  Py: number
  /** Normal reaction R = P_y (N) */
  R: number
  /** Actual friction force acting up-slope (N); equals P_x when static */
  f: number
  /** Net force along the slope P_x - f (N) */
  netFx: number
  /** Time when the crate reaches the end of the incline (Infinity if static) */
  tEnd: number
}

export function computePlaneForces(p: PlaneLabParams) {
  const rad = (p.angleDeg * Math.PI) / 180
  const P = p.massKg * p.g
  const Px = P * Math.sin(rad)
  const Py = P * Math.cos(rad)
  const R = Py
  const isStatic = Px <= p.frictionMaxN + 1e-9
  // Static friction balances P_x exactly so net force along the slope is zero.
  const f = isStatic ? Px : p.frictionMaxN
  const netFx = isStatic ? 0 : Px - f
  const a = isStatic ? 0 : netFx / p.massKg
  const tEnd = a > 1e-9 ? Math.sqrt((2 * p.lengthM) / a) : Number.POSITIVE_INFINITY

  return { P, Px, Py, R, f, netFx, a, isStatic, tEnd }
}

export function planeStateAt(t: number, p: PlaneLabParams): PlaneLabState {
  const forces = computePlaneForces(p)
  const clampedT = Math.max(0, Math.min(t, Number.isFinite(forces.tEnd) ? forces.tEnd : t))

  if (forces.isStatic || forces.a <= 1e-9) {
    return { t: clampedT, x: 0, v: 0, ...forces }
  }

  const x = Math.min(p.lengthM, 0.5 * forces.a * clampedT * clampedT)
  const v = forces.a * clampedT
  return { t: clampedT, x, v, ...forces }
}
