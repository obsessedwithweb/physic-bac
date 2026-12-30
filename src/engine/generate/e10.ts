import type { ExamGraphScale } from "@/engine/measure/graph"
import {
  VerticalMotion,
  type VerticalMotionParams,
} from "@/engine/physics/vertical-motion"
import type { Quantity } from "@/engine/units"

export const E10_CANONICAL: VerticalMotionParams = {
  drag: "linear",
  buoyancy: "off",
  m: 100,
  k: 80,
  g: 10,
  v0: 0,
  rhoF: 0,
  volume: 0,
}

export interface E10Variant {
  seed: number
  params: VerticalMotionParams
  derived: Record<string, Quantity>
  graph: ExamGraphScale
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

function buildGraphScale(params: VerticalMotionParams): ExamGraphScale {
  const d = VerticalMotion.derive(params)
  const vLim = d.v_lim.value
  const xMajorStep = vLim <= 16 ? 5 : 10
  const yMajorStep = 2
  const xMax = Math.ceil((vLim * 1.25) / xMajorStep) * xMajorStep
  const yMax = Math.ceil((params.g * 1.1) / yMajorStep) * yMajorStep

  return {
    xMax,
    yMax,
    xMajorStep,
    yMajorStep,
    xUnit: "m/s",
    yUnit: "m/s^2",
    // Default reading band: half a small square (5 small squares per major division).
    vTolerance: xMajorStep / 10,
    aTolerance: yMajorStep / 10,
  }
}

const VALID_VARIANTS: Array<{ m: number; k: number; g: number }> = [
  { m: 100, k: 80, g: 10 }, // Canonical E10: v_l = 12.5, A = -0.8
  { m: 80, k: 64, g: 10 }, // v_l = 12.5, A = -0.8
  { m: 90, k: 60, g: 10 }, // v_l = 15, A = -0.667
  { m: 75, k: 50, g: 10 }, // v_l = 15, A = -0.667
  { m: 80, k: 40, g: 10 }, // v_l = 20, A = -0.5
  { m: 120, k: 80, g: 10 }, // v_l = 15, A = -0.667
  { m: 100, k: 50, g: 10 }, // v_l = 20, A = -0.5
  { m: 60, k: 48, g: 10 }, // v_l = 12.5, A = -0.8
  { m: 90, k: 45, g: 10 }, // v_l = 20, A = -0.5
  { m: 70, k: 56, g: 10 }, // v_l = 12.5, A = -0.8
  { m: 110, k: 44, g: 10 }, // v_l = 25, A = -0.4
  { m: 100, k: 40, g: 10 }, // v_l = 25, A = -0.4
  { m: 85, k: 68, g: 10 }, // v_l = 12.5, A = -0.8
  { m: 64, k: 32, g: 10 }, // v_l = 20, A = -0.5
  { m: 100, k: 98, g: 9.8 }, // v_l = 10, A = -0.98
  { m: 80, k: 39.2, g: 9.8 }, // v_l = 20, A = -0.49
]

export function generateE10(seed: number): E10Variant {
  const normalizedSeed = Math.abs(Math.trunc(seed))
  if (normalizedSeed === 0) {
    return {
      seed: 0,
      params: { ...E10_CANONICAL },
      derived: VerticalMotion.derive(E10_CANONICAL),
      graph: buildGraphScale(E10_CANONICAL),
    }
  }

  const rand = mulberry32(normalizedSeed)
  // Pick deterministically from the curated, constraint-checked pool (avoiding seed 0 default).
  const idx = Math.floor(rand() * VALID_VARIANTS.length)
  const chosen = VALID_VARIANTS[idx]
  const params: VerticalMotionParams = {
    drag: "linear",
    buoyancy: "off",
    m: chosen.m,
    k: chosen.k,
    g: chosen.g,
    v0: 0,
    rhoF: 0,
    volume: 0,
  }

  return {
    seed: normalizedSeed,
    params,
    derived: VerticalMotion.derive(params),
    graph: buildGraphScale(params),
  }
}

export function nextRandomSeed(currentSeed: number): number {
  const next = Math.floor(Math.random() * 9999) + 1
  return next === currentSeed ? (next % 9999) + 1 : next
}
