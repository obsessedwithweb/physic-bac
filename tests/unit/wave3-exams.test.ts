import { describe, expect, it } from "vitest"

import {
  generateE25,
  generateE29,
  generateE39,
  generateE56,
} from "@/engine/generate/wave3"

describe("Wave 3 vertical fall generators", () => {
  it("E25 matches ball fall (m = 30 g, v_lim = 20 m/s)", () => {
    const v = generateE25(0)
    expect(v.derived.v_lim.value).toBeCloseTo(20, 1)
    expect(v.derived.a0.value).toBeCloseTo(9.8, 2)
  })

  it("E29 matches helicopter parachute drop (m = 80 kg, v_lim = 50 m/s, τ = 5 s)", () => {
    const v = generateE29(0)
    expect(v.derived.v_lim.value).toBeCloseTo(50, 1)
    expect(v.derived.tau.value).toBeCloseTo(5, 2)
  })

  it("E39 matches small ball fall (v_lim = 2.0 m/s, τ = 0.2 s)", () => {
    const v = generateE39(0)
    expect(v.derived.v_lim.value).toBeCloseTo(2.0, 2)
    expect(v.derived.tau.value).toBeCloseTo(0.2, 2)
  })

  it("E56 matches weather probe (m = 2.5 kg, Π = 3 N, k = 1.32 kg/m, quadratic)", () => {
    const v = generateE56(0)
    expect(v.params.drag).toBe("quadratic")
    expect(v.derived.Pi.value).toBeCloseTo(3.0, 2)
    expect(v.derived.a0.value).toBeCloseTo(8.6, 2)
    expect(v.derived.v_lim.value).toBeCloseTo(4.04, 1)
  })
})
