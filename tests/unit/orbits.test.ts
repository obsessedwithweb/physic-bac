import { describe, expect, it } from "vitest"

import {
  BODIES,
  CircularOrbit,
  EllipticOrbit,
  GRAV_G,
} from "@/engine/physics/orbits"
import {
  DIM_ACCEL,
  DIM_FORCE,
  DIM_GRAV_CONST,
  DIM_KEPLER_RATIO,
  DIM_LENGTH,
  DIM_MASS,
  DIM_TIME,
  dimDiv,
  dimEq,
  dimMul,
  dimPow,
} from "@/engine/units"

const relErr = (actual: number, expected: number) =>
  Math.abs(actual - expected) / Math.abs(expected)

describe("CircularOrbit laws & docs/verification.md golden values", () => {
  it("keeps T²/r³ constant across altitudes around Earth", () => {
    const k1 = CircularOrbit.keplerRatio(
      CircularOrbit.period(BODIES.earth.massKg, BODIES.earth.radiusM + 400e3),
      BODIES.earth.radiusM + 400e3
    )
    const k2 = CircularOrbit.keplerRatio(
      CircularOrbit.period(
        BODIES.earth.massKg,
        BODIES.earth.radiusM + 20_000e3
      ),
      BODIES.earth.radiusM + 20_000e3
    )
    const kTheory = CircularOrbit.keplerConstant(BODIES.earth.massKg)
    expect(relErr(k1, kTheory)).toBeLessThan(1e-12)
    expect(relErr(k2, kTheory)).toBeLessThan(1e-12)
  })

  it("matches E01 golden values (T²/r³ = 9.91e-14, T at r=2.66e7m = 12.0 h)", () => {
    const kEarth = CircularOrbit.keplerConstant(BODIES.earth.massKg)
    expect(relErr(kEarth, 9.91e-14)).toBeLessThan(0.01)

    const T_h = CircularOrbit.period(BODIES.earth.massKg, 2.66e7) / 3600
    expect(relErr(T_h, 12.0)).toBeLessThan(0.01)
  })

  it("matches E09 golden values (h = 35,827 km, v = 3071 m/s, F ≈ 446.6 N)", () => {
    const M = 6.0e24
    const R = 6.38e6
    const T = 86164
    const m = 2000
    const r = CircularOrbit.radiusFromPeriod(M, T)
    const hKm = (r - R) / 1000
    const v = CircularOrbit.orbitalSpeed(M, r)
    const F = CircularOrbit.gravityForce(M, m, r)

    expect(relErr(hKm, 35827)).toBeLessThan(0.005)
    expect(relErr(v, 3071)).toBeLessThan(0.005)
    expect(relErr(F, 446.6)).toBeLessThan(0.01)
  })

  it("matches E12 Sun mass from Kepler slope", () => {
    const slope = 2.998e-19 // s²/m³ corresponding to ~1.97e30 kg
    const M = CircularOrbit.massFromKeplerSlope(slope)
    expect(relErr(M, 1.97e30)).toBeLessThan(0.01)
  })

  it("shows gravity at 400 km is still ~89% of surface gravity", () => {
    const g0 = CircularOrbit.gravityAccel(
      BODIES.earth.massKg,
      BODIES.earth.radiusM
    )
    const g400 = CircularOrbit.gravityAccel(
      BODIES.earth.massKg,
      BODIES.earth.radiusM + 400e3
    )
    const ratio = g400 / g0
    expect(ratio).toBeGreaterThan(0.87)
    expect(ratio).toBeLessThan(0.9)
  })

  it("satisfies dimensional analysis for G and Kepler constant", () => {
    // [G] = [F][L]² / [M]²
    const gDim = dimDiv(
      dimMul(DIM_FORCE, dimPow(DIM_LENGTH, 2)),
      dimPow(DIM_MASS, 2)
    )
    expect(dimEq(gDim, DIM_GRAV_CONST)).toBe(true)

    // [T²/r³] = [1 / (G M)]
    const keplerFromGM = dimDiv(
      { M: 0, L: 0, T: 0 },
      dimMul(DIM_GRAV_CONST, DIM_MASS)
    )
    const keplerFromTR = dimDiv(dimPow(DIM_TIME, 2), dimPow(DIM_LENGTH, 3))
    expect(dimEq(keplerFromGM, DIM_KEPLER_RATIO)).toBe(true)
    expect(dimEq(keplerFromTR, DIM_KEPLER_RATIO)).toBe(true)

    // [v²/r] = [a]
    const acDim = dimDiv(dimPow(dimDiv(DIM_LENGTH, DIM_TIME), 2), DIM_LENGTH)
    expect(dimEq(acDim, DIM_ACCEL)).toBe(true)
    expect(GRAV_G).toBeCloseTo(6.67e-11, 13)
  })
})

describe("EllipticOrbit laws & RK4 agreement", () => {
  const earth = BODIES.earth
  const r0 = earth.radiusM + 500e3

  it("classifies impact, circle, ellipse, and escape outcomes", () => {
    expect(
      EllipticOrbit.fromLaunch(earth.massKg, earth.radiusM, r0, 5000).outcome
    ).toBe("impact")
    const vCirc = CircularOrbit.orbitalSpeed(earth.massKg, r0)
    expect(
      EllipticOrbit.fromLaunch(earth.massKg, earth.radiusM, r0, vCirc).outcome
    ).toBe("circle")
    expect(
      EllipticOrbit.fromLaunch(earth.massKg, earth.radiusM, r0, vCirc * 1.15)
        .outcome
    ).toBe("ellipse")
    const vEsc = CircularOrbit.escapeSpeed(earth.massKg, r0)
    expect(
      EllipticOrbit.fromLaunch(earth.massKg, earth.radiusM, r0, vEsc * 1.05)
        .outcome
    ).toBe("escape")
  })

  it("enforces r_p * v_p = r_a * v_a (Kepler 2 / angular momentum conservation)", () => {
    const orbit = EllipticOrbit.fromLaunch(
      earth.massKg,
      earth.radiusM,
      r0,
      9000
    )
    expect(orbit.outcome).toBe("ellipse")
    expect(
      relErr(orbit.rPeri * orbit.vPeri, orbit.rApo * orbit.vApo)
    ).toBeLessThan(1e-10)
  })

  it("sweeps equal areas in equal times (Kepler 2nd law)", () => {
    const orbit = EllipticOrbit.fromLaunch(
      earth.massKg,
      earth.radiusM,
      r0,
      9200
    )
    const dt = orbit.periodS / 12
    const areaNearPeri = EllipticOrbit.sweptArea(0, dt, orbit, 128)
    const areaNearApo = EllipticOrbit.sweptArea(
      orbit.periodS * 0.5,
      orbit.periodS * 0.5 + dt,
      orbit,
      128
    )
    expect(relErr(areaNearPeri, areaNearApo)).toBeLessThan(1e-4)
  })

  it("matches RK4 integration positions to closed-form EllipticOrbit", () => {
    const orbit = EllipticOrbit.fromLaunch(
      earth.massKg,
      earth.radiusM,
      r0,
      8800
    )
    const dt = 5
    const steps = 200 // 1000 s along the orbit
    const { points, impacted } = EllipticOrbit.integrateRK4(
      earth.massKg,
      earth.radiusM,
      r0,
      8800,
      dt,
      steps
    )
    expect(impacted).toBe(false)
    const rkEnd = points[points.length - 1]
    const exactEnd = EllipticOrbit.stateAt(dt * steps, orbit)
    expect(relErr(rkEnd.r, exactEnd.r)).toBeLessThan(1e-4)
    expect(
      Math.hypot(rkEnd.x - exactEnd.x, rkEnd.y - exactEnd.y) / r0
    ).toBeLessThan(1e-4)
  })
})
