import type { ExamGraphScale } from "@/engine/measure/graph"
import {
  VerticalMotion,
  type VerticalMotionParams,
} from "@/engine/physics/vertical-motion"
import type { Quantity } from "@/engine/units"

/**
 * Canonical Bac 2010 RT/MT (E13):
 * m = 19 g = 0.019 kg, g = 9.8 m/s², linear drag f = kv with buoyancy Π = 0.0198 N.
 * v_lim = 1.14 m/s → k = (m·g − Π) / v_lim ≈ 0.146 kg/s (PDF key erroneously prints 0.16).
 */
export const E13_CANONICAL: VerticalMotionParams = {
  drag: "linear",
  buoyancy: "on",
  m: 0.019,
  k: 0.1459649,
  g: 9.8,
  v0: 0,
  rhoF: 1.2,
  volume: 0.0198 / (1.2 * 9.8),
}

export interface VerticalFallVariant {
  seed: number
  params: VerticalMotionParams
  derived: Record<string, Quantity>
  graph: ExamGraphScale
  tMax: number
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
  const tMax = Number((tau * 6.5).toFixed(2))
  const yMajorStep = vLim <= 1.6 ? 0.2 : vLim <= 4 ? 0.5 : 1
  const yMax = Math.ceil((vLim * 1.18) / yMajorStep) * yMajorStep
  const xMajorStep = Number(tau.toFixed(2))
  return {
    tMax,
    graph: {
      xMax: tMax,
      yMax,
      xMajorStep,
      yMajorStep,
      xUnit: "s",
      yUnit: "m/s",
      vTolerance: yMajorStep * 0.25,
      aTolerance: d.a0.value * 0.08,
    },
  }
}

const VALID_E13_VARIANTS: Array<{
  m: number
  k: number
  g: number
  pi: number
}> = [
  { m: 0.019, k: 0.1459649, g: 9.8, pi: 0.0198 },
  { m: 0.025, k: 0.16, g: 9.8, pi: 0.025 },
  { m: 0.02, k: 0.125, g: 10, pi: 0.02 },
  { m: 0.03, k: 0.18, g: 9.8, pi: 0.024 },
  { m: 0.015, k: 0.1, g: 10, pi: 0.015 },
]

export function generateE13(seed: number): VerticalFallVariant {
  const s = Math.abs(Math.trunc(seed))
  if (s === 0) {
    const { graph, tMax } = buildVTGraphScale(E13_CANONICAL)
    return {
      seed: 0,
      params: { ...E13_CANONICAL },
      derived: VerticalMotion.derive(E13_CANONICAL),
      graph,
      tMax,
    }
  }
  const rand = mulberry32(s)
  const chosen =
    VALID_E13_VARIANTS[Math.floor(rand() * VALID_E13_VARIANTS.length)]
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
