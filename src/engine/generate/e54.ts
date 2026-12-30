import type { ExamGraphScale } from "@/engine/measure/graph"
import {
  VerticalMotion,
  type VerticalMotionParams,
} from "@/engine/physics/vertical-motion"
import type { VerticalFallVariant } from "@/engine/generate/e13"

/**
 * Canonical Bac 2017 SE (E54):
 * Light sphere falling in air, linear drag f = kv with buoyancy Π.
 * m = 2.6 g = 0.0026 kg, g = 9.80 m/s², ρ_air = 1.3 kg/m³, V = 3.6e-4 m³.
 * P = 0.02548 N, Π = 0.0045864 N → a0 = 8.04 m/s².
 * From Fig. 63: v_lim = 6.0 m/s → k = (P − Π) / v_lim = 3.48e-3 kg/s
 * (PDF key erroneously prints 3.84e-3).
 */
export const E54_CANONICAL: VerticalMotionParams = {
  drag: "linear",
  buoyancy: "on",
  m: 0.0026,
  k: 0.0034822667,
  g: 9.8,
  v0: 0,
  rhoF: 1.3,
  volume: 3.6e-4,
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
  const yMajorStep = 1
  const yMax = Math.ceil((vLim * 1.18) / yMajorStep) * yMajorStep
  const xMajorStep = 0.5
  return {
    tMax,
    graph: {
      xMax: tMax,
      yMax,
      xMajorStep,
      yMajorStep,
      xUnit: "s",
      yUnit: "m/s",
      vTolerance: 0.25,
      aTolerance: 0.4,
    },
  }
}

const VALID_E54_VARIANTS: Array<{
  m: number
  k: number
  g: number
  rhoF: number
  volume: number
}> = [
  { m: 0.0026, k: 0.0034822667, g: 9.8, rhoF: 1.3, volume: 3.6e-4 },
  { m: 0.0032, k: 0.004, g: 9.8, rhoF: 1.3, volume: 4.0e-4 },
  { m: 0.004, k: 0.0052, g: 10, rhoF: 1.3, volume: 5.0e-4 },
  { m: 0.0028, k: 0.0038, g: 10, rhoF: 1.3, volume: 3.0e-4 },
]

export function generateE54(seed: number): VerticalFallVariant {
  const s = Math.abs(Math.trunc(seed))
  if (s === 0) {
    const { graph, tMax } = buildVTGraphScale(E54_CANONICAL)
    return {
      seed: 0,
      params: { ...E54_CANONICAL },
      derived: VerticalMotion.derive(E54_CANONICAL),
      graph,
      tMax,
    }
  }
  const rand = mulberry32(s)
  const chosen =
    VALID_E54_VARIANTS[Math.floor(rand() * VALID_E54_VARIANTS.length)]
  const params: VerticalMotionParams = {
    drag: "linear",
    buoyancy: "on",
    v0: 0,
    ...chosen,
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
