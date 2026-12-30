import { describe, expect, it } from "vitest"

import {
  generateE06,
  generateE14,
  generateE21,
  generateE32,
} from "@/engine/generate/wave2"

describe("Wave 2 vertical fall generators", () => {
  it("E14 matches webcam fall graph (v_lim = 19.6 m/s, τ = 2.0 s)", () => {
    const v = generateE14(0)
    expect(v.derived.v_lim.value).toBeCloseTo(19.6, 1)
    expect(v.derived.tau.value).toBeCloseTo(2.0, 2)
    expect(v.derived.a0.value).toBeCloseTo(9.8, 2)
  })

  it("E06 matches Huygens balloon (v_lim = 2.5 m/s, τ = 0.25 s)", () => {
    const v = generateE06(0)
    expect(v.derived.v_lim.value).toBeCloseTo(2.5, 2)
    expect(v.derived.tau.value).toBeCloseTo(0.25, 3)
  })

  it("E21 models quadratic drag with buoyancy on rubber ball", () => {
    const v = generateE21(0)
    expect(v.params.drag).toBe("quadratic")
    expect(v.derived.Pi.value).toBeCloseTo(1.8e-4, 5)
    expect(v.derived.v_lim.value).toBeGreaterThan(5)
  })

  it("E32 hailstone matches v_lim = 25 m/s and k ≈ 2.04e-4 kg/m", () => {
    const v = generateE32(0)
    expect(v.params.drag).toBe("quadratic")
    expect(v.derived.v_lim.value).toBeCloseTo(25, 1)
    expect(v.params.k).toBeCloseTo(2.04e-4, 5)
  })
})
