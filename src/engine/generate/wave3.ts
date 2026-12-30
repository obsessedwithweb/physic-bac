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

/** E25 (Bac 2012 SE, p. 9): Ball falling in air, m = 30 g, g = 9.80 m/s², v_lim = 20 m/s, τ ≈ 2.04 s */
export function generateE25(seed: number): VerticalFallVariant {
  const m = seed === 0 ? 0.03 : 0.03 + (Math.abs(Math.trunc(seed)) % 4) * 0.005
  const g = 9.8
  const vLimTarget = seed === 0 ? 20 : 18 + (Math.abs(Math.trunc(seed)) % 4) * 2
  const k = (m * g) / vLimTarget
  return makeVariant(
    seed,
    { drag: "linear", buoyancy: "off", m, k, g, v0: 0, rhoF: 0, volume: 0 },
    10,
    2,
    4
  )
}

/** E29 (Bac 2013 RT, p. 10): Parachutist dropped from stationary helicopter, m = 80 kg, g = 10 m/s², v_lim = 50 m/s, τ = 5 s */
export function generateE29(seed: number): VerticalFallVariant {
  const m = seed === 0 ? 80 : 70 + (Math.abs(Math.trunc(seed)) % 4) * 10
  const g = 10
  const k = m / 5
  return makeVariant(
    seed,
    { drag: "linear", buoyancy: "off", m, k, g, v0: 0, rhoF: 0, volume: 0 },
    25,
    5,
    10
  )
}

/** E39 (Bac 2015 RT, p. 15): Small ball falling in air, g = 10 m/s², linear drag, v_lim = 2.0 m/s, τ = 0.20 s */
export function generateE39(seed: number): VerticalFallVariant {
  const m = seed === 0 ? 0.02 : 0.02 + (Math.abs(Math.trunc(seed)) % 4) * 0.005
  const g = 10
  const tauTarget =
    seed === 0 ? 0.2 : 0.2 + (Math.abs(Math.trunc(seed)) % 3) * 0.05
  const k = m / tauTarget
  return makeVariant(
    seed,
    { drag: "linear", buoyancy: "off", m, k, g, v0: 0, rhoF: 0, volume: 0 },
    1.2,
    0.2,
    0.5
  )
}

/** E56 (Bac 2017 SE, p. 22): Weather balloon probe (parachute + box), m = 2.5 kg, g = 9.80 m/s², Π = 3 N, k = 1.32 kg/m (quadratic) */
export function generateE56(seed: number): VerticalFallVariant {
  const m = seed === 0 ? 2.5 : 2.5 + (Math.abs(Math.trunc(seed)) % 3) * 0.5
  const g = 9.8
  const k = seed === 0 ? 1.32 : 1.2 + (Math.abs(Math.trunc(seed)) % 4) * 0.1
  const rhoF = 1.2
  const pi = 3.0
  const volume = pi / (rhoF * g)
  return makeVariant(
    seed,
    { drag: "quadratic", buoyancy: "on", m, k, g, v0: 0, rhoF, volume },
    3,
    0.5,
    1
  )
}
