/**
 * Pure TypeScript measurement helpers for orbital graphs (Kepler 3rd law).
 * No React, no DOM.
 */

import { CircularOrbit, GRAV_G } from "@/engine/physics/orbits"

export interface KeplerMoonMeasurement {
  id: string
  nameAr: string
  radiusM: number
  periodS: number
  r3M3: number
  t2S2: number
  /** Whether this moon is shown as one of the primary two measurements */
  primary: boolean
}

export interface KeplerDataset {
  moons: KeplerMoonMeasurement[]
  /** Scale divisor for r³ axis (e.g. 1e21 m³) */
  r3UnitScale: number
  r3UnitExp: number
  /** Scale divisor for T² axis (e.g. 1e8 s²) */
  t2UnitScale: number
  t2UnitExp: number
  /** Axis upper bounds in scaled display units */
  xMaxScaled: number
  yMaxScaled: number
  xMajorStepScaled: number
  yMajorStepScaled: number
  /** Exact engine slope T² / r³ in SI units (s²/m³) */
  exactSlopeSI: number
}

function niceStep(rawMax: number): { max: number; step: number } {
  if (!Number.isFinite(rawMax) || rawMax <= 0) return { max: 10, step: 2 }
  const roughStep = rawMax / 4
  const mag = 10 ** Math.floor(Math.log10(roughStep))
  const norm = roughStep / mag
  const stepNorm = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10
  const step = stepNorm * mag
  const max = Math.ceil(rawMax / step) * step
  return { max, step }
}

/**
 * Generates idealized circular moon measurements around a hidden central mass
 * using the tested CircularOrbit engine model. Never exposes the mass directly.
 */
export function buildKeplerExperimentDataset(
  centralMassKg: number,
  radiiM: readonly number[] = [1.0e7, 1.5e7, 1.9e7],
  namesAr: readonly string[] = ["القمر أ", "القمر ب", "القمر ج"]
): KeplerDataset {
  const moons: KeplerMoonMeasurement[] = radiiM.map((radiusM, idx) => {
    const periodS = CircularOrbit.period(centralMassKg, radiusM)
    return {
      id: `moon-${idx + 1}`,
      nameAr: namesAr[idx] ?? `القمر ${idx + 1}`,
      radiusM,
      periodS,
      r3M3: radiusM ** 3,
      t2S2: periodS ** 2,
      primary: idx < 2,
    }
  })

  const maxR3 = Math.max(...moons.map((m) => m.r3M3))
  const maxT2 = Math.max(...moons.map((m) => m.t2S2))

  const r3UnitExp = Math.floor(Math.log10(maxR3)) - 1
  const t2UnitExp = Math.floor(Math.log10(maxT2)) - 1
  const r3UnitScale = 10 ** r3UnitExp
  const t2UnitScale = 10 ** t2UnitExp

  const xNice = niceStep((maxR3 / r3UnitScale) * 1.15)
  const yNice = niceStep((maxT2 / t2UnitScale) * 1.15)

  return {
    moons,
    r3UnitScale,
    r3UnitExp,
    t2UnitScale,
    t2UnitExp,
    xMaxScaled: xNice.max,
    yMaxScaled: yNice.max,
    xMajorStepScaled: xNice.step,
    yMajorStepScaled: yNice.step,
    exactSlopeSI: CircularOrbit.keplerConstant(centralMassKg),
  }
}

/**
 * Computes slope dy/dx in SI units from two measured points.
 * Returns null if points coincide or input is invalid.
 */
export function slopeBetweenPoints(
  r3A: number,
  t2A: number,
  r3B: number,
  t2B: number
): number | null {
  const dx = r3B - r3A
  if (!Number.isFinite(dx) || Math.abs(dx) < 1e-12) return null
  const slope = (t2B - t2A) / dx
  return Number.isFinite(slope) && slope > 0 ? slope : null
}

/**
 * Converts a Kepler slope a = T²/r³ (SI: s²/m³) into central mass M = 4π² / (G·a) (kg).
 */
export function massFromSlopeSI(slopeSI: number, G = GRAV_G): number | null {
  if (!Number.isFinite(slopeSI) || slopeSI <= 0) return null
  const mass = CircularOrbit.massFromKeplerSlope(slopeSI, G)
  return Number.isFinite(mass) && mass > 0 ? mass : null
}
