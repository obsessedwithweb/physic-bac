import {
  DIM_ACCEL,
  DIM_FORCE,
  DIM_LENGTH,
  DIM_TIME,
  DIM_VELOCITY,
  type Quantity,
} from "@/engine/units"

export interface PlaneParams {
  /** Inclination angle in degrees (0 for horizontal, >0 for inclined down-slope) */
  angleDeg: number
  /** Body mass in kg */
  massKg: number
  /** Gravitational acceleration in m/s² */
  g: number
  /** Constant kinetic / max-static friction force opposing motion (N) */
  frictionN: number
  /** Optional applied pulling force magnitude along/angled to slope (N) */
  pullForceN?: number
  /** Angle of applied pulling force relative to the slope surface (degrees) */
  pullAngleDeg?: number
  /** Initial velocity down the slope (m/s) */
  v0?: number
  /** Total plane length (m) */
  lengthM?: number
}

export interface PlaneState {
  t: number
  x: number
  v: number
  a: number
  isStatic: boolean
  P: number
  Px: number
  Py: number
  R: number
  f: number
  netFx: number
  tEnd: number
  /** Kinetic energy Ec = 0.5 * m * v² (J) */
  Ec: number
  /** Gravitational potential energy relative to bottom of plane (J) */
  Epp: number
}

export const Plane = {
  id: "Plane" as const,

  forces(p: PlaneParams) {
    const rad = (p.angleDeg * Math.PI) / 180
    const pullRad = ((p.pullAngleDeg ?? 0) * Math.PI) / 180
    const pullF = p.pullForceN ?? 0

    const P = p.massKg * p.g
    const Px = P * Math.sin(rad)
    const Py = P * Math.cos(rad)
    const FxPull = pullF * Math.cos(pullRad)
    const FyPull = pullF * Math.sin(pullRad)

    // Normal reaction keeps body on the plane (clamped >= 0)
    const R = Math.max(0, Py - FyPull)
    const driving = Px + FxPull
    const v0 = p.v0 ?? 0

    // Static equilibrium when starting from rest and |driving| <= frictionN
    const isStatic =
      Math.abs(v0) < 1e-9 && Math.abs(driving) <= p.frictionN + 1e-9
    const f = isStatic
      ? driving
      : v0 > 0 || (v0 === 0 && driving > 0)
        ? p.frictionN
        : -p.frictionN
    const netFx = isStatic ? 0 : driving - f
    const a = isStatic ? 0 : netFx / p.massKg

    return { P, Px, Py, FxPull, FyPull, R, f, netFx, a, isStatic }
  },

  derive(p: PlaneParams): Record<string, Quantity> {
    const fs = Plane.forces(p)
    const length = p.lengthM ?? 4
    const v0 = p.v0 ?? 0
    const tEnd = fs.isStatic
      ? Number.POSITIVE_INFINITY
      : fs.a > 1e-9
        ? (-v0 + Math.sqrt(Math.max(0, v0 * v0 + 2 * fs.a * length))) / fs.a
        : v0 > 1e-9
          ? length / v0
          : Number.POSITIVE_INFINITY

    return {
      a: {
        id: "a",
        tex: "a",
        nameAr: "التسارع",
        dim: DIM_ACCEL,
        unit: "m/s^2",
        value: fs.a,
      },
      f: {
        id: "f",
        tex: "f",
        nameAr: "قوة الاحتكاك",
        dim: DIM_FORCE,
        unit: "N",
        value: fs.f,
      },
      R: {
        id: "R",
        tex: "R",
        nameAr: "رد الفعل الناظمي",
        dim: DIM_FORCE,
        unit: "N",
        value: fs.R,
      },
      tEnd: {
        id: "tEnd",
        tex: "t_f",
        nameAr: "زمن الوصول",
        dim: DIM_TIME,
        unit: "s",
        value: tEnd,
      },
      length: {
        id: "length",
        tex: "L",
        nameAr: "طول المسار",
        dim: DIM_LENGTH,
        unit: "m",
        value: length,
      },
      vEnd: {
        id: "vEnd",
        tex: "v_f",
        nameAr: "السرعة النهائية",
        dim: DIM_VELOCITY,
        unit: "m/s",
        value:
          fs.isStatic || !Number.isFinite(tEnd)
            ? 0
            : Math.max(0, v0 + fs.a * tEnd),
      },
    }
  },

  state(t: number, p: PlaneParams): PlaneState {
    const fs = Plane.forces(p)
    const length = p.lengthM ?? 4
    const v0 = p.v0 ?? 0
    const d = Plane.derive(p)
    const tEnd = d.tEnd.value
    const clampedT = Math.max(0, Number.isFinite(tEnd) ? Math.min(t, tEnd) : t)

    let x = 0
    let v = v0
    if (!fs.isStatic) {
      x = Math.min(
        length,
        Math.max(0, v0 * clampedT + 0.5 * fs.a * clampedT * clampedT)
      )
      v = Math.max(0, v0 + fs.a * clampedT)
    }

    const rad = (p.angleDeg * Math.PI) / 180
    const height = Math.max(0, (length - x) * Math.sin(rad))
    const Ec = 0.5 * p.massKg * v * v
    const Epp = p.massKg * p.g * height

    return {
      t: clampedT,
      x,
      v,
      a: fs.a,
      isStatic: fs.isStatic,
      P: fs.P,
      Px: fs.Px,
      Py: fs.Py,
      R: fs.R,
      f: fs.f,
      netFx: fs.netFx,
      tEnd,
      Ec,
      Epp,
    }
  },
}
