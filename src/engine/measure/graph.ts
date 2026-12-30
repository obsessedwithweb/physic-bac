import {
  VerticalMotion,
  type VerticalMotionParams,
} from "@/engine/physics/vertical-motion"

export interface Point2D {
  x: number
  y: number
}

export interface ExamGraphScale {
  xMax: number
  yMax: number
  xMajorStep: number
  yMajorStep: number
  xUnit: string
  yUnit: string
  /** Accepted half-band for reading v_lim from the graph (half a small square) */
  vTolerance: number
  /** Accepted half-band for reading a0 = g from the graph */
  aTolerance: number
}

export function aOfVSeries(p: VerticalMotionParams, samples = 24): Point2D[] {
  const d = VerticalMotion.derive(p)
  const vMax =
    Number.isFinite(d.v_lim.value) && d.v_lim.value > 0 ? d.v_lim.value : 20
  const points: Point2D[] = []
  for (let i = 0; i <= samples; i++) {
    const v = (vMax * i) / samples
    const a =
      d.g_prime.value -
      (p.k / p.m) * (p.drag === "quadratic" ? v * Math.abs(v) : v)
    points.push({ x: v, y: a })
  }
  return points
}

export function vOfTSeries(
  p: VerticalMotionParams,
  tMax: number,
  samples = 60
): Point2D[] {
  const points: Point2D[] = []
  for (let i = 0; i <= samples; i++) {
    const t = (tMax * i) / samples
    const s = VerticalMotion.state(t, p)
    points.push({ x: t, y: s.v })
  }
  return points
}

/**
 * Accepts a reading within +/- band of expected value.
 */
export function isWithinBand(
  actual: number,
  expected: number,
  band: number
): boolean {
  return Number.isFinite(actual) && Math.abs(actual - expected) <= band + 1e-9
}
