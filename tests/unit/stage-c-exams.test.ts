import { describe, expect, it } from "vitest"

import { diagnoseValue, E10_MISTAKE_RULES } from "@/engine/diagnose"
import { generateE13 } from "@/engine/generate/e13"
import { generateE54 } from "@/engine/generate/e54"
import { generateE58 } from "@/engine/generate/e58"
import { VerticalMotion } from "@/engine/physics/vertical-motion"

describe("Stage C verified vertical fall exams", () => {
  it("E13 canonical values match verification.md (NOT PDF error 0.16)", () => {
    const v = generateE13(0)
    expect(v.derived.Pi.value).toBeCloseTo(0.0198, 4)
    expect(v.params.k).toBeCloseTo(0.146, 3)
    expect(Math.abs(v.params.k - 0.16)).toBeGreaterThan(0.01)
    expect(v.derived.v_lim.value).toBeCloseTo(1.14, 2)
  })

  it("E54 canonical values match verification.md (NOT PDF error 3.84e-3)", () => {
    const v = generateE54(0)
    expect(v.derived.a0.value).toBeCloseTo(8.04, 2)
    expect(v.params.k).toBeCloseTo(3.48e-3, 5)
    expect(Math.abs(v.params.k - 3.84e-3)).toBeGreaterThan(3e-4)
    expect(v.derived.v_lim.value).toBeCloseTo(6.0, 2)
  })

  it("E58 canonical values match verification.md", () => {
    const v = generateE58(0)
    expect(v.params.k).toBeCloseTo(0.02, 3)
    expect(v.derived.Pi.value).toBeCloseTo(0.14, 3)
    expect(v.derived.tau.value).toBeCloseTo(1.0, 2)
    expect(v.derived.v_lim.value).toBeCloseTo(3.0, 2)
  })

  it("free fall (drag none, buoyancy off) equals v = g·t", () => {
    const p = {
      drag: "none" as const,
      buoyancy: "off" as const,
      m: 1,
      k: 0,
      g: 9.8,
      v0: 0,
      rhoF: 0,
      volume: 0,
    }
    expect(VerticalMotion.state(2, p).v).toBeCloseTo(19.6, 5)
    expect(VerticalMotion.state(2, p).a).toBeCloseTo(9.8, 5)
  })

  it("diagnoses buoyancy omission on a0 and k", () => {
    const e54 = generateE54(0)
    const diagA0 = diagnoseValue(
      9.8,
      [E10_MISTAKE_RULES.forgotBuoyancyForA0()],
      e54.params
    )
    expect(diagA0?.id).toBe("forgot-buoyancy-a0")

    const wrongK = (e54.params.m * e54.params.g) / e54.derived.v_lim.value
    const diagK = diagnoseValue(
      wrongK,
      [E10_MISTAKE_RULES.forgotBuoyancyForK()],
      e54.params
    )
    expect(diagK?.id).toBe("forgot-buoyancy-k")
  })
})
