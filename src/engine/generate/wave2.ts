import type { ExamGraphScale } from "@/engine/measure/graph"
import {
  VerticalMotion,
  type VerticalMotionParams,
} from "@/engine/physics/vertical-motion"
import type { VerticalFallVariant } from "@/engine/generate/e13"

function makeVariant(
  seed: number,
  params: VerticalMotionParams,
  tMax: number,
  xMajorStep: number,
  yMajorStep: number
): VerticalFallVariant {
  const d = VerticalMotion.derive(params)
  const yMax = Math.ceil((d.v_lim.value * 1.18) / yMajorStep) * yMajorStep
  const graph: ExamGraphScale = {
    xMax: tMax,
    yMax,
    xMajorStep,
    yMajorStep,
    xUnit: "s",
    yUnit: "m/s",
    vTolerance: yMajorStep * 0.2,
    aTolerance: d.a0.value * 0.08,
  }
  return { seed, params, derived: d, graph, tMax }
}

/** E14 (Bac 2010 SE, p. 5): webcam fall, linear drag, buoyancy neglected, v_lim = 19.6 m/s, a0 = 9.8 m/s² */
export function generateE14(seed: number): VerticalFallVariant {
  const shift = seed === 0 ? 0 : (Math.abs(Math.trunc(seed)) % 3) * 0.2
  const m = Number((0.05 + shift * 0.05).toFixed(3))
  const g = 9.8
  const k = m / 2.0 // τ = 2.0 s → v_lim = 19.6 m/s
  return makeVariant(
    seed,
    { drag: "linear", buoyancy: "off", m, k, g, v0: 0, rhoF: 0, volume: 0 },
    10,
    2,
    4
  )
}

/** E06 (Bac 2008 SE, p. 2): Huygens balloon, linear drag, v_lim = 2.5 m/s, τ = 0.25 s */
export function generateE06(seed: number): VerticalFallVariant {
  const m =
    seed === 0 ? 0.025 : 0.025 + (Math.abs(Math.trunc(seed)) % 4) * 0.005
  const g = 10
  const k = m / 0.25
  return makeVariant(
    seed,
    { drag: "linear", buoyancy: "off", m, k, g, v0: 0, rhoF: 0, volume: 0 },
    1.6,
    0.4,
    0.5
  )
}

/** E21 (Bac 2011 SE, p. 7): rubber ball, quadratic drag f = k·v², buoyancy on */
export function generateE21(seed: number): VerticalFallVariant {
  const m = 0.003
  const r = 0.015
  const volume = (4 / 3) * Math.PI * r * r * r
  const rhoF = 1.3
  const g = 9.8
  const k =
    seed === 0 ? 5.0e-4 : 4.5e-4 + (Math.abs(Math.trunc(seed)) % 4) * 0.5e-4
  return makeVariant(
    seed,
    { drag: "quadratic", buoyancy: "on", m, k, g, v0: 0, rhoF, volume },
    3,
    0.5,
    2
  )
}

/** E32 (Bac 2013 SE, p. 12): hailstone, D = 3 cm, m = 13 g, quadratic drag, Π = 1.80e-4 N, v_lim = 25 m/s */
export function generateE32(seed: number): VerticalFallVariant {
  const m = 0.013
  const r = 0.015
  const volume = (4 / 3) * Math.PI * r * r * r
  const rhoF = 1.3
  const g = 9.8
  // Question 3 neglects Π for k = m·g / v_lim²
  const vLimTarget = seed === 0 ? 25 : 22 + (Math.abs(Math.trunc(seed)) % 4) * 2
  const k = (m * g) / (vLimTarget * vLimTarget)
  return makeVariant(
    seed,
    { drag: "quadratic", buoyancy: "off", m, k, g, v0: 0, rhoF, volume },
    10,
    2,
    5
  )
}
