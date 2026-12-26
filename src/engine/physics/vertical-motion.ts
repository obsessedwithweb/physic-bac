import {
  DIM_ACCEL,
  DIM_FORCE,
  DIM_RATE,
  DIM_TIME,
  DIM_VELOCITY,
  type Quantity,
} from "@/engine/units"

export type DragMode = "none" | "linear" | "quadratic"
export type BuoyancyMode = "on" | "off"

export interface VerticalMotionParams {
  drag: DragMode
  buoyancy: BuoyancyMode
  /** Mass in kg */
  m: number
  /** Drag coefficient: kg/s for linear (kv), kg/m for quadratic (kv²) */
  k: number
  /** Gravitational acceleration in m/s² (always a parameter, never global) */
  g: number
  /** Initial velocity in m/s along downward-positive axis */
  v0: number
  /** Fluid density in kg/m³ (used when buoyancy === 'on') */
  rhoF: number
  /** Body volume in m³ (used when buoyancy === 'on') */
  volume: number
}

export interface VerticalState {
  t: number
  x: number
  v: number
  a: number
}

export interface ForceVector {
  id: "P" | "Pi" | "f"
  tex: string
  origin: "center"
  /** Downward-positive vertical component in Newtons */
  vector: { x: number; y: number }
}

export interface PhysEvent {
  t: number
  kind: "apex" | "terminal-regime"
  labelAr: string
}

function buoyancyForce(p: VerticalMotionParams): number {
  return p.buoyancy === "on" ? p.rhoF * p.volume * p.g : 0
}

function effectiveGravity(p: VerticalMotionParams): number {
  const pi = buoyancyForce(p)
  return (p.m * p.g - pi) / p.m
}

function accelFromVelocity(v: number, p: VerticalMotionParams): number {
  const gPrime = effectiveGravity(p)
  if (p.drag === "none" || p.k === 0) return gPrime
  if (p.drag === "linear") return gPrime - (p.k / p.m) * v
  // v * |v| keeps drag opposing motion even when rising (v < 0).
  return gPrime - (p.k / p.m) * v * Math.abs(v)
}

function rk4Integrate(targetT: number, p: VerticalMotionParams): VerticalState {
  if (targetT <= 0) {
    return { t: 0, x: 0, v: p.v0, a: accelFromVelocity(p.v0, p) }
  }
  const steps = Math.max(40, Math.ceil(targetT / 0.005))
  const dt = targetT / steps
  let x = 0
  let v = p.v0
  for (let i = 0; i < steps; i++) {
    const k1v = accelFromVelocity(v, p)
    const k1x = v

    const k2v = accelFromVelocity(v + 0.5 * dt * k1v, p)
    const k2x = v + 0.5 * dt * k1v

    const k3v = accelFromVelocity(v + 0.5 * dt * k2v, p)
    const k3x = v + 0.5 * dt * k2v

    const k4v = accelFromVelocity(v + dt * k3v, p)
    const k4x = v + dt * k3v

    v += (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v)
    x += (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x)
  }
  return { t: targetT, x, v, a: accelFromVelocity(v, p) }
}

export const VerticalMotion = {
  id: "VerticalMotion" as const,

  derive(p: VerticalMotionParams): Record<string, Quantity> {
    const pi = buoyancyForce(p)
    const gPrime = effectiveGravity(p)
    const a0 = accelFromVelocity(p.v0, p)

    let vLim = Number.POSITIVE_INFINITY
    let tau = Number.POSITIVE_INFINITY
    let A = 0

    if (p.drag === "linear" && p.k > 0) {
      tau = p.m / p.k
      vLim = (p.m * gPrime) / p.k
      A = -p.k / p.m
    } else if (p.drag === "quadratic" && p.k > 0) {
      vLim = Math.sign(gPrime) * Math.sqrt((p.m * Math.abs(gPrime)) / p.k)
      // Graphical definition for quadratic drag: tangent at t=0 meets v = v_lim.
      tau = a0 !== 0 ? Math.abs((vLim - p.v0) / a0) : Number.POSITIVE_INFINITY
      A = -p.k / p.m
    }

    return {
      Pi: {
        id: "Pi",
        tex: "\\Pi",
        nameAr: "دافعة أرخميدس",
        dim: DIM_FORCE,
        unit: "N",
        value: pi,
      },
      g_prime: {
        id: "g_prime",
        tex: "g'",
        nameAr: "الجاذبية الفعّالة",
        dim: DIM_ACCEL,
        unit: "m/s^2",
        value: gPrime,
      },
      a0: {
        id: "a0",
        tex: "a_0",
        nameAr: "التسارع الابتدائي",
        dim: DIM_ACCEL,
        unit: "m/s^2",
        value: a0,
      },
      v_lim: {
        id: "v_lim",
        tex: "v_{\\ell}",
        nameAr: "السرعة الحدية",
        dim: DIM_VELOCITY,
        unit: "m/s",
        value: vLim,
      },
      tau: {
        id: "tau",
        tex: "\\tau",
        nameAr: "الزمن المميز",
        dim: DIM_TIME,
        unit: "s",
        value: tau,
      },
      A: {
        id: "A",
        tex: "A",
        nameAr: "الميل",
        dim: DIM_RATE,
        unit: "s^{-1}",
        value: A,
      },
      B: {
        id: "B",
        tex: "B",
        nameAr: "الترتيب عند المبدأ",
        dim: DIM_ACCEL,
        unit: "m/s^2",
        value: gPrime,
      },
    }
  },

  state(t: number, p: VerticalMotionParams): VerticalState {
    if (t <= 0) {
      return { t: 0, x: 0, v: p.v0, a: accelFromVelocity(p.v0, p) }
    }
    const gPrime = effectiveGravity(p)
    if (p.drag === "none" || p.k === 0) {
      return {
        t,
        x: p.v0 * t + 0.5 * gPrime * t * t,
        v: p.v0 + gPrime * t,
        a: gPrime,
      }
    }
    if (p.drag === "linear") {
      const tau = p.m / p.k
      const vLim = (p.m * gPrime) / p.k
      const expTerm = Math.exp(-t / tau)
      const v = vLim + (p.v0 - vLim) * expTerm
      const x = vLim * t + (p.v0 - vLim) * tau * (1 - expTerm)
      const a = gPrime - (p.k / p.m) * v
      return { t, x, v, a }
    }
    return rk4Integrate(t, p)
  },

  forces(t: number, p: VerticalMotionParams): ForceVector[] {
    const { v } = VerticalMotion.state(t, p)
    const forces: ForceVector[] = [
      {
        id: "P",
        tex: "\\vec{P}",
        origin: "center",
        vector: { x: 0, y: p.m * p.g },
      },
    ]

    if (p.buoyancy === "on") {
      forces.push({
        id: "Pi",
        tex: "\\vec{\\Pi}",
        origin: "center",
        vector: { x: 0, y: -buoyancyForce(p) },
      })
    }

    if (p.drag !== "none" && p.k > 0) {
      const fY = p.drag === "linear" ? -p.k * v : -p.k * v * Math.abs(v)
      forces.push({
        id: "f",
        tex: "\\vec{f}",
        origin: "center",
        vector: { x: 0, y: fY },
      })
    }

    return forces
  },

  events(p: VerticalMotionParams): PhysEvent[] {
    const d = VerticalMotion.derive(p)
    const events: PhysEvent[] = []
    if (Number.isFinite(d.tau.value)) {
      events.push({
        t: 5 * d.tau.value,
        kind: "terminal-regime",
        labelAr: "بداية النظام الدائم تقريباً (5τ)",
      })
    }
    return events
  },
}
