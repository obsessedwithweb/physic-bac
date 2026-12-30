import type { ExamGraphScale } from "@/engine/measure/graph"
import {
  VerticalMotion,
  type VerticalMotionParams,
} from "@/engine/physics/vertical-motion"
import type { VerticalFallVariant } from "@/engine/generate/e13"

/**
 * Canonical Bac 2018 RT/MT (E58):
 * Air-filled rubber balloon falling in air, linear drag f = kv with buoyancy Π.
 * m = 20 g = 0.020 kg, g = 10 m/s².
 * From Fig. 66: v_lim = 3.0 m/s, τ = 1.0 s → k = m / τ = 0.020 kg/s, Π = mg − k·v_lim = 0.14 N.
 */
export const E58_CANONICAL: VerticalMotionParams = {
  drag: "linear",
  buoyancy: "on",
  m: 0.02,
  k: 0.02,
  g: 10,
  v0: 0,
  rhoF: 1.2,
  volume: 0.14 / (1.2 * 10),
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildVTGraphScale(params: VerticalMotionParams): {
  graph: ExamGraphScale
  tMax: number
} {
  const d = VerticalMotion.derive(params)
  const vLim = d.v_lim.value
  const tau = d.tau.value
  const tMax = Number((tau * 6).toFixed(2))
  const yMajorStep = 0.5
  const yMax = Math.ceil((vLim * 1.2) / yMajorStep) * yMajorStep
  const xMajorStep = 1
  return {
    tMax,
    graph: {
      xMax: tMax,
      yMax,
      xMajorStep,
      yMajorStep,
      xUnit: "s",
      yUnit: "m/s",
      vTolerance: 0.2,
      aTolerance: 0.3,
    },
  }
}

const VALID_E58_VARIANTS: Array<{
  m: number
  k: number
  g: number
  pi: number
}> = [
  { m: 0.02, k: 0.02, g: 10, pi: 0.14 },
  { m: 0.025, k: 0.025, g: 10, pi: 0.15 },
  { m: 0.03, k: 0.024, g: 10, pi: 0.18 },
  { m: 0.018, k: 0.018, g: 10, pi: 0.12 },
]

export function generateE58(seed: number): VerticalFallVariant {
  const s = Math.abs(Math.trunc(seed))
  if (s === 0) {
    const { graph, tMax } = buildVTGraphScale(E58_CANONICAL)
    return {
      seed: 0,
      params: { ...E58_CANONICAL },
      derived: VerticalMotion.derive(E58_CANONICAL),
      graph,
      tMax,
    }
  }
  const rand = mulberry32(s)
  const chosen =
    VALID_E58_VARIANTS[Math.floor(rand() * VALID_E58_VARIANTS.length)]
  const params: VerticalMotionParams = {
    drag: "linear",
    buoyancy: "on",
    m: chosen.m,
    k: chosen.k,
    g: chosen.g,
    v0: 0,
    rhoF: 1.2,
    volume: chosen.pi / (1.2 * chosen.g),
  }
  const { graph, tMax } = buildVTGraphScale(params)
  return {
    seed: s,
    params,
    derived: VerticalMotion.derive(params),
    graph,
    tMax,
  }
}
