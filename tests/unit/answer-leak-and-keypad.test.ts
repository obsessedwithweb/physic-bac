import { describe, expect, it } from "vitest"

import { computePlaneForces, planeStateAt } from "@/components/design/plane-lab-math"
import { applyKeypadKey, toPreviewTex, type KeypadKey } from "@/components/inputs/keypad-config"
import { parseNumber } from "@/engine/units"

describe("Fix 0A: keypad independence and scientific notation", () => {
  it("produces identical text for identical key presses regardless of context", () => {
    const keys: KeypadKey[] = ["2", ",", "0", "4", "×10^", "-", "4"]
    const run = () => keys.reduce((acc, k) => applyKeypadKey(acc, k), "")
    const textA = run()
    const textB = run()
    expect(textA).toBe("2,04×10^-4")
    expect(textB).toBe(textA)
    expect(parseNumber(textA)).toBeCloseTo(2.04e-4, 8)
  })

  it("never pre-fills an exponent when pressing ×10^", () => {
    expect(applyKeypadKey("3,5", "×10^")).toBe("3,5×10^")
    expect(applyKeypadKey("", "×10^")).toBe("1×10^")
    expect(toPreviewTex("3,5×10^")).toBe("3{,}5 \\times 10^{\\square}")
  })

  it("toggles sign on mantissa or exponent depending on cursor section", () => {
    expect(applyKeypadKey("5,2", "-")).toBe("-5,2")
    expect(applyKeypadKey("-5,2", "-")).toBe("5,2")
    expect(applyKeypadKey("2×10^3", "-")).toBe("2×10^-3")
    expect(applyKeypadKey("2×10^-3", "-")).toBe("2×10^3")
  })
})

describe("Plane lab preview kinematics & static friction (Amendment A)", () => {
  it("balances static friction exactly so net force is zero when g sin α <= f/m", () => {
    // m = 2 kg, g = 10, α = 15° → Px = 20 * sin(15°) ≈ 5.176 N <= rubber f_max = 12 N
    const forces = computePlaneForces({
      angleDeg: 15,
      massKg: 2,
      g: 10,
      frictionMaxN: 12,
      lengthM: 4,
    })
    expect(forces.isStatic).toBe(true)
    expect(forces.f).toBeCloseTo(forces.Px, 6)
    expect(forces.netFx).toBeCloseTo(0, 6)
    expect(forces.a).toBe(0)

    const st = planeStateAt(2.5, {
      angleDeg: 15,
      massKg: 2,
      g: 10,
      frictionMaxN: 12,
      lengthM: 4,
    })
    expect(st.x).toBe(0)
    expect(st.v).toBe(0)
  })

  it("matches frictionless kinematics a = g sin α and x = 0.5 a t²", () => {
    const p = { angleDeg: 30, massKg: 2, g: 10, frictionMaxN: 0, lengthM: 4 }
    const st = planeStateAt(1.0, p)
    expect(st.isStatic).toBe(false)
    expect(st.a).toBeCloseTo(5.0, 5)
    expect(st.x).toBeCloseTo(2.5, 5)
    expect(st.v).toBeCloseTo(5.0, 5)
    expect(st.f).toBe(0)
  })

  it("uses kinetic friction when sliding down with friction", () => {
    // m = 2 kg, g = 10, α = 30° → Px = 10 N > wood f = 4 N → netFx = 6 N, a = 3 m/s²
    const st = planeStateAt(1.0, {
      angleDeg: 30,
      massKg: 2,
      g: 10,
      frictionMaxN: 4,
      lengthM: 4,
    })
    expect(st.isStatic).toBe(false)
    expect(st.f).toBe(4)
    expect(st.netFx).toBeCloseTo(6, 5)
    expect(st.a).toBeCloseTo(3, 5)
    expect(st.x).toBeCloseTo(1.5, 5)
  })
})
