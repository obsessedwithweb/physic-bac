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

/* -------------------------------------------------------------------------- */
/* Generalized 2D two-body orbit solver, diagnostics, events, and body bounds */
/* -------------------------------------------------------------------------- */

export type OrbitClassification =
  | "impact"
  | "circular"
  | "elliptic"
  | "parabolic"
  | "hyperbolic"
  | "radial"
  | "invalid"

export type OrbitTermination =
  | "period-complete"
  | "impact"
  | "observation-limit"
  | "invalid"

export interface OrbitInitialState {
  xM: number
  yM: number
  vxMps: number
  vyMps: number
  centralBodyId: BodyId
  satelliteMassKg: number
}

export interface OrbitalElements {
  muM3ps2: number
  specificEnergyJPerKg: number
  /** Signed specific angular momentum h_z = x*vy - y*vx (m²/s). Negative = clockwise/prograde from (0, r0). */
  specificAngularMomentumM2PerS: number
  eccentricity: number
  eccVecX: number
  eccVecY: number
  semiMajorAxisM: number | null
  periapsisM: number | null
  apoapsisM: number | null
  periodS: number | null
  argumentOfPeriapsisRad: number
  /** True anomaly of the initial point in radians */
  initialTrueAnomalyRad: number
  /** True when trajectory is within educational circular speed/eccentricity band */
  isNearCircular: boolean
}

export interface OrbitDiagnostics {
  radiusM: number
  altitudeM: number
  speedMps: number
  radialSpeedMps: number
  tangentialSpeedMps: number
  gravitationalForceN: number
  gravitationalAccelerationMps2: number
  normalAccelerationMps2: number
  tangentialAccelerationMps2: number
  circularSpeedMps: number
  escapeSpeedMps: number
  specificEnergyJPerKg: number
  specificAngularMomentumM2PerS: number
  eccentricity: number
}

export type OrbitEventType =
  | "periapsis"
  | "apoapsis"
  | "impact"
  | "period-complete"
  | "observation-limit"

export interface OrbitEvent {
  type: OrbitEventType
  timeS: number
  state: OrbitState
}

export interface OrbitSimulationMeta {
  method: "kepler-analytic" | "rk4-adaptive" | "invalid"
  stepCount: number
  maxEnergyRelErr: number
  maxMomentumRelErr: number
  dtNominalS: number
}

export interface OrbitBounds2D {
  minX: number
  maxX: number
  minY: number
  maxY: number
}

export interface OrbitSimulationResult {
  initial: OrbitInitialState
  body: CelestialBody
  classification: OrbitClassification
  /** Maps generalized classification to the 4 core student outcomes */
  outcome: OrbitOutcome
  elements: OrbitalElements
  durationS: number
  termination: OrbitTermination
  events: OrbitEvent[]
  bounds: OrbitBounds2D
  meta: OrbitSimulationMeta
  stateAt: (timeS: number) => OrbitState
  sample: (startS: number, endS: number, count: number) => OrbitState[]
  errorMessageAr?: string
}

export interface BodyLaunchBounds {
  altMinKm: number
  altMaxKm: number
  altStepKm: number
  defaultAltKm: number
  speedMinKms: number
  speedMaxKms: number
  speedStepKms: number
  defaultSpeedKms: number
  presets: Array<{ id: string; labelAr: string; altitudeKm: number }>
}

/**
 * Returns physically sensible UI slider bounds and presets for each supported body.
 */
export function getBodyLaunchBounds(bodyId: BodyId): BodyLaunchBounds {
  const body = BODIES[bodyId]
  const geoR =
    body.rotationPeriodS > 0
      ? CircularOrbit.radiusFromPeriod(body.massKg, body.rotationPeriodS)
      : null
  const geoAltKm = geoR !== null ? (geoR - body.radiusM) / 1000 : null

  switch (bodyId) {
    case "earth": {
      const geoRounded = geoAltKm !== null ? Math.round(geoAltKm) : 35786
      const defaultSpeed =
        CircularOrbit.orbitalSpeed(body.massKg, body.radiusM + 400e3) / 1000
      return {
        altMinKm: 160,
        altMaxKm: 42000,
        altStepKm: 10,
        defaultAltKm: 400,
        speedMinKms: 0.5,
        speedMaxKms: 14,
        speedStepKms: 0.01,
        defaultSpeedKms: Number(defaultSpeed.toFixed(2)),
        presets: [
          { id: "leo", labelAr: "مدار منخفض", altitudeKm: 400 },
          { id: "meo", labelAr: "متوسط", altitudeKm: 2000 },
          { id: "geo", labelAr: "جيومستقر", altitudeKm: geoRounded },
        ],
      }
    }
    case "mars": {
      const defaultAlt = 400
      const defaultSpeed =
        CircularOrbit.orbitalSpeed(body.massKg, body.radiusM + defaultAlt * 1000) /
        1000
      return {
        altMinKm: 120,
        altMaxKm: 22000,
        altStepKm: 20,
        defaultAltKm: defaultAlt,
        speedMinKms: 0.3,
        speedMaxKms: 8,
        speedStepKms: 0.01,
        defaultSpeedKms: Number(defaultSpeed.toFixed(2)),
        presets: [
          { id: "low", labelAr: "منخفض", altitudeKm: 400 },
          { id: "phobos", labelAr: "فوبوس", altitudeKm: 5989 },
          { id: "areo", labelAr: "ثابت مريخياً", altitudeKm: Math.round(geoAltKm ?? 17032) },
        ],
      }
    }
    case "jupiter": {
      const defaultAlt = 20000
      const defaultSpeed =
        CircularOrbit.orbitalSpeed(body.massKg, body.radiusM + defaultAlt * 1000) /
        1000
      return {
        altMinKm: 2000,
        altMaxKm: 180000,
        altStepKm: 200,
        defaultAltKm: defaultAlt,
        speedMinKms: 5,
        speedMaxKms: 70,
        speedStepKms: 0.1,
        defaultSpeedKms: Number(defaultSpeed.toFixed(2)),
        presets: [
          { id: "low", labelAr: "قريب", altitudeKm: 20000 },
          { id: "sync", labelAr: "متزامن", altitudeKm: Math.round(geoAltKm ?? 89000) },
        ],
      }
    }
    case "saturn": {
      const defaultAlt = 20000
      const defaultSpeed =
        CircularOrbit.orbitalSpeed(body.massKg, body.radiusM + defaultAlt * 1000) /
        1000
      return {
        altMinKm: 2000,
        altMaxKm: 150000,
        altStepKm: 200,
        defaultAltKm: defaultAlt,
        speedMinKms: 4,
        speedMaxKms: 45,
        speedStepKms: 0.1,
        defaultSpeedKms: Number(defaultSpeed.toFixed(2)),
        presets: [
          { id: "low", labelAr: "قريب", altitudeKm: 20000 },
          { id: "sync", labelAr: "متزامن", altitudeKm: Math.round(geoAltKm ?? 54000) },
        ],
      }
    }
    case "sun": {
      const defaultAlt = 50_000_000
      const defaultSpeed =
        CircularOrbit.orbitalSpeed(body.massKg, body.radiusM + defaultAlt * 1000) /
        1000
      return {
        altMinKm: 10_000_000,
        altMaxKm: 250_000_000,
        altStepKm: 500_000,
        defaultAltKm: defaultAlt,
        speedMinKms: 10,
        speedMaxKms: 95,
        speedStepKms: 0.2,
        defaultSpeedKms: Number(defaultSpeed.toFixed(2)),
        presets: [
          { id: "mercury", labelAr: "عطارد", altitudeKm: 57_200_000 },
          { id: "earth", labelAr: "الأرض", altitudeKm: 148_900_000 },
        ],
      }
    }
  }
}

/**
 * Computes safe speed range for a given body and altitude so the slider
 * always spans impact, circular, elliptic, and escape speeds.
 */
export function getSpeedSliderRange(
  bodyId: BodyId,
  altitudeKm: number
): { minKms: number; maxKms: number; stepKms: number; vCircKms: number; vEscKms: number } {
  const body = BODIES[bodyId]
  const r = Math.max(body.radiusM * 1.001, body.radiusM + Math.max(0, altitudeKm) * 1000)
  const vCircKms = CircularOrbit.orbitalSpeed(body.massKg, r) / 1000
  const vEscKms = CircularOrbit.escapeSpeed(body.massKg, r) / 1000
  const maxKms = Number(Math.max(vEscKms * 1.35, 1.0).toFixed(2))
  const minKms = Number(Math.max(0, Math.min(0.2, vCircKms * 0.05)).toFixed(2))
  const stepKms = maxKms > 30 ? 0.1 : maxKms > 10 ? 0.02 : 0.01
  return { minKms, maxKms, stepKms, vCircKms, vEscKms }
}

/**
 * Builds a 2D initial state at (0, R + h) with tangential/radial components:
 * - beta = 0°  => purely tangential (prograde along +x, retrograde along -x)
 * - beta > 0°  => outward radial component (+y)
 * - beta < 0°  => inward radial component (-y)
 */
export function launchStateFromPolar(params: {
  centralBodyId: BodyId
  altitudeM: number
  speedMps: number
  directionDeg?: number
  prograde?: boolean
  satelliteMassKg?: number
}): OrbitInitialState {
  const body = BODIES[params.centralBodyId]
  const r0 = body.radiusM + params.altitudeM
  const betaRad = ((params.directionDeg ?? 0) * Math.PI) / 180
  const sign = (params.prograde ?? true) ? 1 : -1
  const vT = params.speedMps * Math.cos(betaRad)
  const vR = params.speedMps * Math.sin(betaRad)
  return {
    xM: 0,
    yM: r0,
    vxMps: sign * vT,
    vyMps: vR,
    centralBodyId: params.centralBodyId,
    satelliteMassKg: params.satelliteMassKg ?? 500,
  }
}

/**
 * Maps a conic classification and near-circular flag to the 4 student-facing outcomes.
 */
export function outcomeFromClassification(
  classification: OrbitClassification,
  isNearCircular: boolean
): OrbitOutcome {
  if (classification === "impact" || classification === "radial" || classification === "invalid") {
    return "impact"
  }
  if (classification === "circular" || (classification === "elliptic" && isNearCircular)) {
    return "circle"
  }
  if (classification === "elliptic") {
    return "ellipse"
  }
  return "escape"
}

/**
 * Solves Kepler's equation for any real mean anomaly and eccentricity in [0, 1).
 */
function solveKeplerSigned(meanAnomaly: number, e: number): number {
  const twoPi = 2 * Math.PI
  let M = meanAnomaly % twoPi
  if (M < 0) M += twoPi
  if (e < 1e-10) return M
  let E = e < 0.8 ? M : Math.PI
  for (let i = 0; i < 40; i++) {
    const f = E - e * Math.sin(E) - M
    const fp = 1 - e * Math.cos(E)
    const dE = f / fp
    E -= dE
    if (Math.abs(dE) < 1e-12) break
  }
  return E
}

function makeInvalidSimulation(
  initial: OrbitInitialState,
  errorMessageAr: string
): OrbitSimulationResult {
  const body = BODIES[initial.centralBodyId] ?? BODIES.earth
  const mu = GRAV_G * body.massKg
  const fallbackState: OrbitState = {
    t: 0,
    x: initial.xM,
    y: initial.yM,
    vx: 0,
    vy: 0,
    ax: 0,
    ay: 0,
    r: Math.hypot(initial.xM, initial.yM),
    v: 0,
    theta: Math.atan2(initial.yM, initial.xM),
  }
  return {
    initial,
    body,
    classification: "invalid",
    outcome: "impact",
    elements: {
      muM3ps2: mu,
      specificEnergyJPerKg: Number.NaN,
      specificAngularMomentumM2PerS: Number.NaN,
      eccentricity: Number.NaN,
      eccVecX: 0,
      eccVecY: 0,
      semiMajorAxisM: null,
      periapsisM: null,
      apoapsisM: null,
      periodS: null,
      argumentOfPeriapsisRad: 0,
      initialTrueAnomalyRad: 0,
      isNearCircular: false,
    },
    durationS: 0,
    termination: "invalid",
    events: [],
    bounds: {
      minX: -body.radiusM * 2,
      maxX: body.radiusM * 2,
      minY: -body.radiusM * 2,
      maxY: body.radiusM * 2,
    },
    meta: {
      method: "invalid",
      stepCount: 0,
      maxEnergyRelErr: 0,
      maxMomentumRelErr: 0,
      dtNominalS: 0,
    },
    stateAt: () => fallbackState,
    sample: () => [fallbackState],
    errorMessageAr,
  }
}

function rk4IntegrateGeneral(
  initial: OrbitInitialState,
  mu: number,
  bodyRadiusM: number,
  durationLimitS: number,
  maxSteps: number
): {
  points: OrbitState[]
  impacted: boolean
  dtNominalS: number
  maxEnergyRelErr: number
  maxMomentumRelErr: number
} {
  const r0 = Math.hypot(initial.xM, initial.yM)
  const v0 = Math.hypot(initial.vxMps, initial.vyMps)
  const eps0 = 0.5 * v0 * v0 - mu / r0
  const h0 = initial.xM * initial.vyMps - initial.yM * initial.vxMps
  const energyScale = Math.max(Math.abs(eps0), mu / r0, 1)
  const momentumScale = Math.max(Math.abs(h0), r0 * Math.sqrt(mu / r0), 1)

  const accel = (x: number, y: number) => {
    const r2 = Math.max(1e-6, x * x + y * y)
    const r = Math.sqrt(r2)
    const f = -mu / (r2 * r)
    return { ax: f * x, ay: f * y }
  }

  const localDt = (x: number, y: number, vx: number, vy: number) => {
    const r = Math.hypot(x, y)
    const v = Math.hypot(vx, vy)
    const charTime = Math.min(
      Math.sqrt((r * r * r) / mu),
      v > 1 ? r / v : Math.sqrt((r * r * r) / mu)
    )
    return Math.max(0.25, Math.min(durationLimitS / 120, charTime * 0.025))
  }

  let x = initial.xM
  let y = initial.yM
  let vx = initial.vxMps
  let vy = initial.vyMps
  let t = 0
  let impacted = false
  let maxEnergyRelErr = 0
  let maxMomentumRelErr = 0

  const a0 = accel(x, y)
  const points: OrbitState[] = [
    {
      t: 0,
      x,
      y,
      vx,
      vy,
      ax: a0.ax,
      ay: a0.ay,
      r: r0,
      v: v0,
      theta: Math.atan2(y, x),
    },
  ]

  const dtNominalS = localDt(x, y, vx, vy)

  for (let i = 0; i < maxSteps && t < durationLimitS; i++) {
    const dt = Math.min(localDt(x, y, vx, vy), durationLimitS - t)
    const prevX = x,
      prevY = y,
      prevVx = vx,
      prevVy = vy,
      prevT = t,
      prevR = Math.hypot(prevX, prevY)

    const a1 = accel(x, y)
    const k1x = vx,
      k1y = vy,
      k1vx = a1.ax,
      k1vy = a1.ay

    const a2 = accel(x + 0.5 * dt * k1x, y + 0.5 * dt * k1y)
    const k2x = vx + 0.5 * dt * k1vx,
      k2y = vy + 0.5 * dt * k1vy,
      k2vx = a2.ax,
      k2vy = a2.ay

    const a3 = accel(x + 0.5 * dt * k2x, y + 0.5 * dt * k2y)
    const k3x = vx + 0.5 * dt * k2vx,
      k3y = vy + 0.5 * dt * k2vy,
      k3vx = a3.ax,
      k3vy = a3.ay

    const a4 = accel(x + dt * k3x, y + dt * k3y)
    const k4x = vx + dt * k3vx,
      k4y = vy + dt * k3vy,
      k4vx = a4.ax,
      k4vy = a4.ay

    x += (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x)
    y += (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y)
    vx += (dt / 6) * (k1vx + 2 * k2vx + 2 * k3vx + k4vx)
    vy += (dt / 6) * (k1vy + 2 * k2vy + 2 * k3vy + k4vy)
    t += dt

    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(vx) || !Number.isFinite(vy)) {
      break
    }

    const r = Math.hypot(x, y)
    if (r <= bodyRadiusM) {
      // Linear interpolation to surface contact for crisp impact time & marker
      const denom = prevR - r
      const frac = denom > 1e-6 ? Math.max(0, Math.min(1, (prevR - bodyRadiusM) / denom)) : 1
      const ix = prevX + (x - prevX) * frac
      const iy = prevY + (y - prevY) * frac
      const ivx = prevVx + (vx - prevVx) * frac
      const ivy = prevVy + (vy - prevVy) * frac
      const it = prevT + (t - prevT) * frac
      const ir = Math.hypot(ix, iy)
      const ia = accel(ix, iy)
      points.push({
        t: it,
        x: ix,
        y: iy,
        vx: ivx,
        vy: ivy,
        ax: ia.ax,
        ay: ia.ay,
        r: ir,
        v: Math.hypot(ivx, ivy),
        theta: Math.atan2(iy, ix),
      })
      impacted = true
      break
    }

    const v = Math.hypot(vx, vy)
    const ia = accel(x, y)
    const eps = 0.5 * v * v - mu / r
    const hz = x * vy - y * vx
    maxEnergyRelErr = Math.max(maxEnergyRelErr, Math.abs(eps - eps0) / energyScale)
    maxMomentumRelErr = Math.max(maxMomentumRelErr, Math.abs(hz - h0) / momentumScale)

    points.push({
      t,
      x,
      y,
      vx,
      vy,
      ax: ia.ax,
      ay: ia.ay,
      r,
      v,
      theta: Math.atan2(y, x),
    })
  }

  return { points, impacted, dtNominalS, maxEnergyRelErr, maxMomentumRelErr }
}

function interpolateOrbitPoints(points: OrbitState[], tS: number): OrbitState {
  if (points.length === 0) {
    return { t: 0, x: 0, y: 0, vx: 0, vy: 0, ax: 0, ay: 0, r: 0, v: 0, theta: 0 }
  }
  const t = Math.max(0, Math.min(points[points.length - 1].t, tS))
  let lo = 0
  let hi = points.length - 1
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1
    if (points[mid].t <= t) lo = mid
    else hi = mid
  }
  const a = points[lo]
  const b = points[hi]
  const span = b.t - a.t
  if (span <= 1e-12) return { ...a, t }
  const u = (t - a.t) / span
  const x = a.x + (b.x - a.x) * u
  const y = a.y + (b.y - a.y) * u
  const vx = a.vx + (b.vx - a.vx) * u
  const vy = a.vy + (b.vy - a.vy) * u
  const ax = a.ax + (b.ax - a.ax) * u
  const ay = a.ay + (b.ay - a.ay) * u
  return {
    t,
    x,
    y,
    vx,
    vy,
    ax,
    ay,
    r: Math.hypot(x, y),
    v: Math.hypot(vx, vy),
    theta: Math.atan2(y, x),
  }
}

/**
 * Generalized 2D two-body solver handling arbitrary initial position & velocity,
 * prograde/retrograde direction, radial components, non-circular impacts,
 * exact Kepler solving for bound orbits, and adaptive RK4 for impact/escape/radial paths.
 */
export function solveOrbitFromState(
  initial: OrbitInitialState,
  G = GRAV_G
): OrbitSimulationResult {
  const body = BODIES[initial.centralBodyId]
  if (!body) return makeInvalidSimulation(initial, "جسم مركزي غير معروف.")

  const { xM, yM, vxMps, vyMps, satelliteMassKg } = initial
  if (
    !Number.isFinite(xM) ||
    !Number.isFinite(yM) ||
    !Number.isFinite(vxMps) ||
    !Number.isFinite(vyMps) ||
    !Number.isFinite(satelliteMassKg) ||
    satelliteMassKg <= 0
  ) {
    return makeInvalidSimulation(initial, "قيم الإطلاق أو الكتلة غير صالحة.")
  }

  const r0 = Math.hypot(xM, yM)
  if (r0 <= body.radiusM) {
    return makeInvalidSimulation(initial, "يجب أن يكون القمر خارج سطح الجسم المركزي.")
  }

  const mu = G * body.massKg
  const v0Sq = vxMps * vxMps + vyMps * vyMps
  const v0 = Math.sqrt(v0Sq)
  const rDotV = xM * vxMps + yM * vyMps
  const hz = xM * vyMps - yM * vxMps // signed specific angular momentum
  const energy = 0.5 * v0Sq - mu / r0

  // Eccentricity vector: e = ((v² - μ/r) r - (r·v) v) / μ
  const cR = v0Sq - mu / r0
  const eccVecX = (cR * xM - rDotV * vxMps) / mu
  const eccVecY = (cR * yM - rDotV * vyMps) / mu
  const eccentricity = Math.hypot(eccVecX, eccVecY)

  const vCirc = Math.sqrt(mu / r0)
  const energyScale = mu / r0
  const isRadial = Math.abs(hz) < 1e-4 * r0 * vCirc
  const isParabolic = Math.abs(energy) <= 1e-5 * energyScale
  const isBound = energy < -1e-5 * energyScale
  const isExactCircular = isBound && eccentricity < 1e-4
  const isNearCircular =
    isBound && eccentricity < 0.03 && Math.abs(v0 - vCirc) / vCirc < 0.015

  const semiMajorAxisM = isBound || energy > 1e-5 * energyScale ? -mu / (2 * energy) : null
  const periapsisM =
    isRadial
      ? 0
      : semiMajorAxisM !== null
        ? isBound
          ? semiMajorAxisM * (1 - eccentricity)
          : Math.abs(semiMajorAxisM) * (eccentricity - 1)
        : (hz * hz) / (2 * mu)
  const apoapsisM =
    isBound && semiMajorAxisM !== null ? semiMajorAxisM * (1 + eccentricity) : null
  const periodS =
    isBound && semiMajorAxisM !== null && semiMajorAxisM > 0
      ? 2 * Math.PI * Math.sqrt((semiMajorAxisM * semiMajorAxisM * semiMajorAxisM) / mu)
      : null

  const argumentOfPeriapsisRad =
    eccentricity > 1e-8 ? Math.atan2(eccVecY, eccVecX) : Math.atan2(yM, xM)
  const initialTheta = Math.atan2(yM, xM)
  const rawNu0 = initialTheta - argumentOfPeriapsisRad
  const initialTrueAnomalyRad = Math.atan2(Math.sin(rawNu0), Math.cos(rawNu0))

  const elements: OrbitalElements = {
    muM3ps2: mu,
    specificEnergyJPerKg: energy,
    specificAngularMomentumM2PerS: hz,
    eccentricity,
    eccVecX,
    eccVecY,
    semiMajorAxisM,
    periapsisM,
    apoapsisM,
    periodS,
    argumentOfPeriapsisRad,
    initialTrueAnomalyRad,
    isNearCircular,
  }

  let classification: OrbitClassification
  if (isRadial) {
    classification = "radial"
  } else if (isBound) {
    if (periapsisM !== null && periapsisM <= body.radiusM * 1.005) {
      classification = "impact"
    } else if (isExactCircular) {
      classification = "circular"
    } else {
      classification = "elliptic"
    }
  } else if (isParabolic) {
    classification = "parabolic"
  } else {
    classification = "hyperbolic"
  }

  const outcome = outcomeFromClassification(classification, isNearCircular)

  // Bound non-impacting orbits: closed-form Kepler solver for ANY initial velocity & sign!
  if (
    (classification === "circular" || classification === "elliptic") &&
    semiMajorAxisM !== null &&
    periodS !== null
  ) {
    const a = semiMajorAxisM
    const e = eccentricity
    const sqrt1me2 = Math.sqrt(Math.max(0, 1 - e * e))
    const dirSign = hz >= 0 ? 1 : -1 // +1 = CCW, -1 = CW
    const n = (2 * Math.PI) / periodS
    const cosO = Math.cos(argumentOfPeriapsisRad)
    const sinO = Math.sin(argumentOfPeriapsisRad)

    // Initial eccentric anomaly E0 from true anomaly nu0
    const sinNu0 = Math.sin(initialTrueAnomalyRad)
    const cosNu0 = Math.cos(initialTrueAnomalyRad)
    const E0 = Math.atan2(sqrt1me2 * sinNu0, e + cosNu0)
    const M0 = E0 - e * Math.sin(E0)
    // With dirSign = -1 (CW), eccentric anomaly decreases with time (M = M0 - n*t)
    const stateAt = (timeS: number): OrbitState => {
      const M = M0 + dirSign * n * timeS
      const E = solveKeplerSigned(M, e)
      const cosE = Math.cos(E)
      const sinE = Math.sin(E)
      const r = a * (1 - e * cosE)
      const xp = a * (cosE - e)
      const yp = a * sqrt1me2 * sinE
      const eDot = (dirSign * n) / Math.max(1e-12, 1 - e * cosE)
      const vxp = -a * sinE * eDot
      const vyp = a * sqrt1me2 * cosE * eDot

      const x = xp * cosO - yp * sinO
      const y = xp * sinO + yp * cosO
      const vx = vxp * cosO - vyp * sinO
      const vy = vxp * sinO + vyp * cosO
      const r3 = r * r * r
      return {
        t: timeS,
        x,
        y,
        vx,
        vy,
        ax: (-mu * x) / r3,
        ay: (-mu * y) / r3,
        r,
        v: Math.hypot(vx, vy),
        theta: Math.atan2(y, x),
      }
    }

    // Compute exact periapsis/apoapsis event times within [0, periodS]
    const wrapPeriod = (dt: number) => {
      let val = dt % periodS
      if (val < 0) val += periodS
      return val
    }
    const events: OrbitEvent[] = []
    if (!isExactCircular) {
      const tPeri = wrapPeriod((0 - M0) / (dirSign * n))
      const tApo = wrapPeriod((Math.PI - M0) / (dirSign * n))
      events.push({ type: "periapsis", timeS: tPeri, state: stateAt(tPeri) })
      events.push({ type: "apoapsis", timeS: tApo, state: stateAt(tApo) })
    }
    events.push({ type: "period-complete", timeS: periodS, state: stateAt(periodS) })
    events.sort((aEvent, bEvent) => aEvent.timeS - bEvent.timeS)

    // Bounding box from exact orbital samples + central body
    let minX = -body.radiusM
    let maxX = body.radiusM
    let minY = -body.radiusM
    let maxY = body.radiusM
    const sampleCount = 96
    for (let i = 0; i <= sampleCount; i++) {
      const st = stateAt((periodS * i) / sampleCount)
      if (st.x < minX) minX = st.x
      if (st.x > maxX) maxX = st.x
      if (st.y < minY) minY = st.y
      if (st.y > maxY) maxY = st.y
    }

    const sample = (startS: number, endS: number, count: number) => {
      const total = Math.max(2, count)
      const arr: OrbitState[] = []
      for (let i = 0; i < total; i++) {
        arr.push(stateAt(startS + ((endS - startS) * i) / (total - 1)))
      }
      return arr
    }

    return {
      initial,
      body,
      classification,
      outcome,
      elements,
      durationS: periodS,
      termination: "period-complete",
      events,
      bounds: { minX, maxX, minY, maxY },
      meta: {
        method: "kepler-analytic",
        stepCount: 0,
        maxEnergyRelErr: 0,
        maxMomentumRelErr: 0,
        dtNominalS: periodS / 120,
      },
      stateAt,
      sample,
    }
  }

  // Impact, radial, parabolic, or hyperbolic: adaptive bounded RK4
  const charPeriod = 2 * Math.PI * Math.sqrt((r0 * r0 * r0) / mu)
  const durationLimitS =
    classification === "impact" || classification === "radial"
      ? Math.max(charPeriod * 1.25, 3600)
      : Math.max(charPeriod * 0.9, 3600)

  const rk = rk4IntegrateGeneral(initial, mu, body.radiusM, durationLimitS, 2400)
  const finalPt = rk.points[rk.points.length - 1]
  const termination: OrbitTermination = rk.impacted ? "impact" : "observation-limit"

  // Preserve "radial" classification when angular momentum is near-zero;
  // for unbound trajectories whose periapsis dips into the body, classify as "impact".
  const finalClassification: OrbitClassification =
    classification === "radial"
      ? "radial"
      : rk.impacted
        ? "impact"
        : classification
  const finalOutcome = outcomeFromClassification(finalClassification, false)

  const events: OrbitEvent[] = []
  if (rk.impacted) {
    events.push({ type: "impact", timeS: finalPt.t, state: finalPt })
  } else {
    events.push({ type: "observation-limit", timeS: finalPt.t, state: finalPt })
  }

  let minX = -body.radiusM
  let maxX = body.radiusM
  let minY = -body.radiusM
  let maxY = body.radiusM
  for (const pt of rk.points) {
    if (pt.x < minX) minX = pt.x
    if (pt.x > maxX) maxX = pt.x
    if (pt.y < minY) minY = pt.y
    if (pt.y > maxY) maxY = pt.y
  }

  const stateAt = (timeS: number) => interpolateOrbitPoints(rk.points, timeS)
  const sample = (startS: number, endS: number, count: number) => {
    const total = Math.max(2, count)
    const arr: OrbitState[] = []
    for (let i = 0; i < total; i++) {
      arr.push(stateAt(startS + ((endS - startS) * i) / (total - 1)))
    }
    return arr
  }

  return {
    initial,
    body,
    classification: finalClassification,
    outcome: finalOutcome,
    elements,
    durationS: finalPt.t,
    termination,
    events,
    bounds: { minX, maxX, minY, maxY },
    meta: {
      method: "rk4-adaptive",
      stepCount: rk.points.length - 1,
      maxEnergyRelErr: rk.maxEnergyRelErr,
      maxMomentumRelErr: rk.maxMomentumRelErr,
      dtNominalS: rk.dtNominalS,
    },
    stateAt,
    sample,
  }
}

/**
 * Computes full live scientific diagnostics from a state vector and engine parameters.
 * Single source of truth for telemetry and vector arrows.
 */
export function computeDiagnostics(
  state: OrbitState,
  body: CelestialBody,
  satelliteMassKg: number,
  eccentricity: number,
  G = GRAV_G
): OrbitDiagnostics {
  const mu = G * body.massKg
  const r = Math.max(1, state.r)
  const urx = state.x / r
  const ury = state.y / r
  // Clockwise prograde tangent unit vector at (x, y) is (ury, -urx)
  const utx = ury
  const uty = -urx

  const radialSpeedMps = state.vx * urx + state.vy * ury
  const tangentialSpeedMps = state.vx * utx + state.vy * uty
  const speedMps = Math.hypot(state.vx, state.vy)
  const gravitationalAccelerationMps2 = mu / (r * r)
  const gravitationalForceN = (mu * satelliteMassKg) / (r * r)

  // Decompose acceleration along velocity (tangential a_t) and normal (a_n)
  const aRadial = state.ax * urx + state.ay * ury
  const aTotal = Math.hypot(state.ax, state.ay)
  const tangentialAccelerationMps2 =
    speedMps > 1e-3 ? (state.ax * state.vx + state.ay * state.vy) / speedMps : 0
  const normalAccelerationMps2 = Math.sqrt(
    Math.max(0, aTotal * aTotal - tangentialAccelerationMps2 * tangentialAccelerationMps2)
  )
  void aRadial

  const circularSpeedMps = Math.sqrt(mu / r)
  const escapeSpeedMps = Math.sqrt((2 * mu) / r)
  const specificEnergyJPerKg = 0.5 * speedMps * speedMps - mu / r
  const specificAngularMomentumM2PerS = state.x * state.vy - state.y * state.vx

  return {
    radiusM: r,
    altitudeM: r - body.radiusM,
    speedMps,
    radialSpeedMps,
    tangentialSpeedMps,
    gravitationalForceN,
    gravitationalAccelerationMps2,
    normalAccelerationMps2,
    tangentialAccelerationMps2,
    circularSpeedMps,
    escapeSpeedMps,
    specificEnergyJPerKg,
    specificAngularMomentumM2PerS,
    eccentricity,
  }
}

/**
 * Generates concise, reason-first Arabic explanation of a simulation outcome
 * connected to energy, eccentricity, and periapsis.
 */
export function describeOrbitOutcomeAr(sim: OrbitSimulationResult): string {
  const { classification, elements, body } = sim
  const v0 = Math.hypot(sim.initial.vxMps, sim.initial.vyMps) / 1000
  const r0 = Math.hypot(sim.initial.xM, sim.initial.yM)
  const vCirc = CircularOrbit.orbitalSpeed(body.massKg, r0) / 1000
  const vEsc = CircularOrbit.escapeSpeed(body.massKg, r0) / 1000

  if (classification === "invalid") {
    return sim.errorMessageAr ?? "الإعدادات المدخلة غير صالحة فيزيائياً."
  }
  if (classification === "radial") {
    return "الزخم الزاوي شبه معدوم، لذلك يسقط القمر أو يبتعد على خط مستقيم نحو المركز."
  }
  if (classification === "impact") {
    return `الحضيض المحسوب يقع داخل نصف قطر ${body.nameAr}؛ السرعة المماسية أقل من المطلوب لتفادي السطح.`
  }
  if (classification === "circular" || (classification === "elliptic" && elements.isNearCircular)) {
    return `السرعة الابتدائية قريبة من السرعة الدائرية (${vCirc.toFixed(2).replace(".", ",")} km/s) والاختلاف المركزي ضئيل جداً.`
  }
  if (classification === "elliptic") {
    return `الطاقة النوعية سالبة مع اختلاف مركزي e = ${elements.eccentricity.toFixed(2).replace(".", ",")}؛ يتشكل مدار إهليلجي.`
  }
  if (classification === "parabolic") {
    return `السرعة الابتدائية (${v0.toFixed(2).replace(".", ",")} km/s) تساوي تقريباً سرعة الإفلات (${vEsc.toFixed(2).replace(".", ",")} km/s)، فيفلت القمر.`
  }
  return `الطاقة النوعية موجبة لأن السرعة تجاوزت سرعة الإفلات (${vEsc.toFixed(2).replace(".", ",")} km/s)، فيغادر القمر بلا عودة.`
}
