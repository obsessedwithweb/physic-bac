/**
 * Pure TypeScript orbital mechanics engine (no React, no DOM).
 * Single source of truth for circular orbits, elliptic orbits, Kepler's laws,
 * and RK4 integration for sub-orbital impact and escape trajectories.
 */

export const GRAV_G = 6.67e-11 // N·m²/kg² (matches docs/verification.md)

export type BodyId = "earth" | "sun" | "mars" | "jupiter" | "saturn"

export interface CelestialBody {
  id: BodyId
  nameAr: string
  /** Mass in kg */
  massKg: number
  /** Mean radius in m */
  radiusM: number
  /** Sidereal rotation period in seconds (0 if not applicable) */
  rotationPeriodS: number
  /** True for planet-centered orbital scale; false for solar-system views ("ليس بالمقياس") */
  isScaleAccurate: boolean
}

export const BODIES: Record<BodyId, CelestialBody> = {
  earth: {
    id: "earth",
    nameAr: "الأرض",
    massKg: 5.972e24,
    radiusM: 6.371e6,
    rotationPeriodS: 86164,
    isScaleAccurate: true,
  },
  sun: {
    id: "sun",
    nameAr: "الشمس",
    massKg: 1.989e30,
    radiusM: 6.963e8,
    rotationPeriodS: 0,
    isScaleAccurate: false,
  },
  mars: {
    id: "mars",
    nameAr: "المريخ",
    massKg: 6.417e23,
    radiusM: 3.389e6,
    rotationPeriodS: 88642,
    isScaleAccurate: true,
  },
  jupiter: {
    id: "jupiter",
    nameAr: "المشتري",
    massKg: 1.898e27,
    radiusM: 6.991e7,
    rotationPeriodS: 35730,
    isScaleAccurate: true,
  },
  saturn: {
    id: "saturn",
    nameAr: "زحل",
    massKg: 5.683e26,
    radiusM: 5.823e7,
    rotationPeriodS: 38362,
    isScaleAccurate: true,
  },
}

export interface OrbitState {
  t: number
  x: number
  y: number
  vx: number
  vy: number
  ax: number
  ay: number
  r: number
  v: number
  theta: number
}

export type OrbitOutcome = "impact" | "circle" | "ellipse" | "escape"

export interface EllipticOrbitSpec {
  mu: number // G * M (m³/s²)
  bodyRadiusM: number
  r0: number
  v0: number
  /** Specific orbital energy ε = v²/2 - μ/r (J/kg) */
  energy: number
  /** Specific angular momentum h = r0 * v0 (m²/s) */
  h: number
  /** Semi-major axis a (m); Infinity for parabolic, negative for hyperbolic */
  a: number
  /** Eccentricity e >= 0 */
  e: number
  /** Periapsis distance (m) */
  rPeri: number
  /** Apoapsis distance (m); Infinity if unbound */
  rApo: number
  /** Speed at periapsis (m/s) */
  vPeri: number
  /** Speed at apoapsis (m/s); 0 if unbound */
  vApo: number
  /** Orbital period (s); Infinity if unbound */
  periodS: number
  /** Argument of periapsis (rad): 0 if launch is at periapsis, Math.PI if at apoapsis */
  omega: number
  /** True if initial launch speed is at periapsis (v0 >= v_circ) */
  launchAtPeriapsis: boolean
  outcome: OrbitOutcome
}

export const CircularOrbit = {
  /** Gravitational force magnitude F = G M m / r² (N) */
  gravityForce(M: number, m: number, r: number, G = GRAV_G): number {
    return (G * M * m) / (r * r)
  },

  /** Gravitational field / centripetal acceleration g(r) = a_n = G M / r² (m/s²) */
  gravityAccel(M: number, r: number, G = GRAV_G): number {
    return (G * M) / (r * r)
  },

  /** Circular orbital speed v = √(G M / r) (m/s) — circular orbits only */
  orbitalSpeed(M: number, r: number, G = GRAV_G): number {
    return Math.sqrt((G * M) / r)
  },

  /** Escape speed v_esc = √(2 G M / r) (m/s) */
  escapeSpeed(M: number, r: number, G = GRAV_G): number {
    return Math.sqrt((2 * G * M) / r)
  },

  /** Orbital period T = 2π √(r³ / (G M)) (s) */
  period(M: number, r: number, G = GRAV_G): number {
    return 2 * Math.PI * Math.sqrt((r * r * r) / (G * M))
  },

  /** Kepler's 3rd law constant K = 4π² / (G M) (s²/m³) */
  keplerConstant(M: number, G = GRAV_G): number {
    return (4 * Math.PI * Math.PI) / (G * M)
  },

  /** Kepler's ratio T² / r³ (s²/m³) */
  keplerRatio(T: number, r: number): number {
    return (T * T) / (r * r * r)
  },

  /** Radius r from desired period T: r = (G M T² / 4π²)^(1/3) (m) */
  radiusFromPeriod(M: number, T: number, G = GRAV_G): number {
    return Math.cbrt((G * M * T * T) / (4 * Math.PI * Math.PI))
  },

  /** Central body mass M from slope of T² = f(r³): M = 4π² / (G * slope) (kg) */
  massFromKeplerSlope(slope: number, G = GRAV_G): number {
    return (4 * Math.PI * Math.PI) / (G * slope)
  },

  /** Exact state at time t (starting at (0, r) moving along +x, clockwise) */
  stateAt(
    t: number,
    M: number,
    r: number,
    m = 1,
    G = GRAV_G
  ): OrbitState & { F: number } {
    const v = CircularOrbit.orbitalSpeed(M, r, G)
    const omega = v / r
    const theta = Math.PI / 2 - omega * t
    const x = r * Math.cos(theta)
    const y = r * Math.sin(theta)
    const vx = v * Math.sin(theta)
    const vy = -v * Math.cos(theta)
    const a = CircularOrbit.gravityAccel(M, r, G)
    const ax = -a * Math.cos(theta)
    const ay = -a * Math.sin(theta)
    const F = CircularOrbit.gravityForce(M, m, r, G)
    return { t, x, y, vx, vy, ax, ay, r, v, theta, F }
  },
}

/**
 * Solves Kepler's equation M = E - e sin(E) via Newton-Raphson.
 */
export function solveKepler(meanAnomaly: number, e: number): number {
  const twoPi = 2 * Math.PI
  let M = meanAnomaly % twoPi
  if (M < 0) M += twoPi
  let E = e < 0.8 ? M : Math.PI
  for (let i = 0; i < 32; i++) {
    const f = E - e * Math.sin(E) - M
    const fp = 1 - e * Math.cos(E)
    const dE = f / fp
    E -= dE
    if (Math.abs(dE) < 1e-11) break
  }
  return E
}

export const EllipticOrbit = {
  /**
   * Builds an orbit from a tangential launch at (0, r0) with speed v0 along +x.
   * Coordinates place the central body at the origin (0, 0).
   */
  fromLaunch(
    M: number,
    bodyRadiusM: number,
    r0: number,
    v0: number,
    G = GRAV_G
  ): EllipticOrbitSpec {
    const mu = G * M
    const h = r0 * v0
    const energy = 0.5 * v0 * v0 - mu / r0
    const vCirc = Math.sqrt(mu / r0)
    const e = Math.abs(1 - (r0 * v0 * v0) / mu)
    const isCircle = Math.abs(v0 - vCirc) / vCirc < 0.015
    const launchAtPeriapsis = v0 >= vCirc

    if (energy >= -1e-6 * (mu / r0)) {
      const a = energy > 0 ? -mu / (2 * energy) : Number.POSITIVE_INFINITY
      return {
        mu,
        bodyRadiusM,
        r0,
        v0,
        energy,
        h,
        a,
        e,
        rPeri: r0,
        rApo: Number.POSITIVE_INFINITY,
        vPeri: v0,
        vApo: 0,
        periodS: Number.POSITIVE_INFINITY,
        omega: Math.PI / 2,
        launchAtPeriapsis: true,
        outcome: "escape",
      }
    }

    const a = -mu / (2 * energy)
    const rPeri = a * (1 - e)
    const rApo = a * (1 + e)
    const vPeri = h / rPeri
    const vApo = h / rApo
    const periodS = 2 * Math.PI * Math.sqrt((a * a * a) / mu)

    // Launch at (0, r0) along +x:
    // If v0 >= vCirc, launch point is periapsis (theta = π/2).
    // If v0 < vCirc, launch point is apoapsis (theta = π/2, periapsis at -π/2).
    const omega = launchAtPeriapsis ? Math.PI / 2 : -Math.PI / 2
    const outcome: OrbitOutcome =
      rPeri < bodyRadiusM * 1.01 ? "impact" : isCircle ? "circle" : "ellipse"

    return {
      mu,
      bodyRadiusM,
      r0,
      v0,
      energy,
      h,
      a,
      e,
      rPeri,
      rApo,
      vPeri,
      vApo,
      periodS,
      omega,
      launchAtPeriapsis,
      outcome,
    }
  },

  /**
   * Closed-form state at time t for bound circular or elliptic orbits.
   * Starts at (0, r0) moving clockwise (+x initially) to match CircularOrbit.stateAt.
   */
  stateAt(t: number, orbit: EllipticOrbitSpec): OrbitState {
    const { mu, a, e, periodS, omega, launchAtPeriapsis } = orbit
    if (!Number.isFinite(periodS) || a <= 0) {
      return {
        t,
        x: 0,
        y: orbit.r0,
        vx: orbit.v0,
        vy: 0,
        ax: 0,
        ay: -mu / (orbit.r0 * orbit.r0),
        r: orbit.r0,
        v: orbit.v0,
        theta: Math.PI / 2,
      }
    }

    const n = (2 * Math.PI) / periodS
    const mean0 = launchAtPeriapsis ? 0 : Math.PI
    const M = mean0 + n * t
    const E = solveKepler(M, e)

    const cosE = Math.cos(E)
    const sinE = Math.sin(E)
    const sqrt1me2 = Math.sqrt(Math.max(0, 1 - e * e))

    // In perifocal frame (clockwise so +x at t=0 when starting at (0, r0)):
    const xp = a * (cosE - e)
    const yp = -a * sqrt1me2 * sinE
    const r = a * (1 - e * cosE)
    const edot = n / (1 - e * cosE)
    const vxp = -a * sinE * edot
    const vyp = -a * sqrt1me2 * cosE * edot

    // Rotate perifocal frame by omega (periapsis angle from +x)
    const cosO = Math.cos(omega)
    const sinO = Math.sin(omega)
    const x = xp * cosO - yp * sinO
    const y = xp * sinO + yp * cosO
    const vx = vxp * cosO - vyp * sinO
    const vy = vxp * sinO + vyp * cosO

    const r3 = r * r * r
    const ax = (-mu * x) / r3
    const ay = (-mu * y) / r3
    const v = Math.hypot(vx, vy)
    const theta = Math.atan2(y, x)

    return { t, x, y, vx, vy, ax, ay, r, v, theta }
  },

  /**
   * Computes swept area between t1 and t2 via midpoint integration of ½ r² |dθ/dt| dt.
   * For any valid Kepler orbit, equal Δt yields identical area (Kepler's 2nd law).
   */
  sweptArea(
    t1: number,
    t2: number,
    orbit: EllipticOrbitSpec,
    steps = 64
  ): number {
    const dt = (t2 - t1) / steps
    let area = 0
    for (let i = 0; i < steps; i++) {
      const tm = t1 + (i + 0.5) * dt
      const s = EllipticOrbit.stateAt(tm, orbit)
      // |x*vy - y*vx| is the specific angular momentum h = r²|dθ/dt|
      area += 0.5 * Math.abs(s.x * s.vy - s.y * s.vx) * Math.abs(dt)
    }
    return area
  },

  /**
   * RK4 integrator starting at (0, r0) with velocity (v0, 0).
   * Used for impact (Newton's cannon) and escape trajectories and cross-checking EllipticOrbit.
   */
  integrateRK4(
    M: number,
    bodyRadiusM: number,
    r0: number,
    v0: number,
    dt: number,
    maxSteps: number,
    G = GRAV_G
  ): { points: OrbitState[]; impacted: boolean } {
    const mu = G * M
    const accel = (x: number, y: number) => {
      const r2 = x * x + y * y
      const r = Math.sqrt(r2)
      const factor = -mu / (r2 * r)
      return { ax: factor * x, ay: factor * y }
    }

    let x = 0
    let y = r0
    let vx = v0
    let vy = 0
    let t = 0
    let impacted = false

    const points: OrbitState[] = []
    for (let i = 0; i <= maxSteps; i++) {
      const r = Math.hypot(x, y)
      const { ax, ay } = accel(x, y)
      points.push({
        t,
        x,
        y,
        vx,
        vy,
        ax,
        ay,
        r,
        v: Math.hypot(vx, vy),
        theta: Math.atan2(y, x),
      })
      if (i > 0 && r <= bodyRadiusM) {
        impacted = true
        break
      }
      if (i === maxSteps) break

      // RK4 steps
      const a1 = accel(x, y)
      const k1x = vx,
        k1y = vy,
        k1vx = a1.ax,
        k1vy = a1.ay

      const x2 = x + 0.5 * dt * k1x,
        y2 = y + 0.5 * dt * k1y
      const vx2 = vx + 0.5 * dt * k1vx,
        vy2 = vy + 0.5 * dt * k1vy
      const a2 = accel(x2, y2)
      const k2x = vx2,
        k2y = vy2,
        k2vx = a2.ax,
        k2vy = a2.ay

      const x3 = x + 0.5 * dt * k2x,
        y3 = y + 0.5 * dt * k2y
      const vx3 = vx + 0.5 * dt * k2vx,
        vy3 = vy + 0.5 * dt * k2vy
      const a3 = accel(x3, y3)
      const k3x = vx3,
        k3y = vy3,
        k3vx = a3.ax,
        k3vy = a3.ay

      const x4 = x + dt * k3x,
        y4 = y + dt * k3y
      const vx4 = vx + dt * k3vx,
        vy4 = vy + dt * k3vy
      const a4 = accel(x4, y4)
      const k4x = vx4,
        k4y = vy4,
        k4vx = a4.ax,
        k4vy = a4.ay

      x += (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x)
      y += (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y)
      vx += (dt / 6) * (k1vx + 2 * k2vx + 2 * k3vx + k4vx)
      vy += (dt / 6) * (k1vy + 2 * k2vy + 2 * k3vy + k4vy)
      t += dt
    }

    return { points, impacted }
  },
}
