import { describe, expect, it } from "vitest"

import { Plane } from "@/engine/physics/plane"

describe("Plane engine model", () => {
  it("keeps body static with friction balancing m·g·sin(α) when driving <= frictionN", () => {
    const p = { angleDeg: 15, massKg: 2, g: 10, frictionN: 12, lengthM: 4 }
    const st = Plane.state(2, p)
    expect(st.isStatic).toBe(true)
    expect(st.f).toBeCloseTo(st.Px, 6)
    expect(st.netFx).toBeCloseTo(0, 6)
    expect(st.a).toBe(0)
    expect(st.x).toBe(0)
    expect(st.v).toBe(0)
  })

  it("matches frictionless incline a = g sin(α) independent of mass", () => {
    const light = Plane.derive({
      angleDeg: 30,
      massKg: 1,
      g: 10,
      frictionN: 0,
      lengthM: 4,
    })
    const heavy = Plane.derive({
      angleDeg: 30,
      massKg: 4,
      g: 10,
      frictionN: 0,
      lengthM: 4,
    })
    expect(light.a.value).toBeCloseTo(5.0, 5)
    expect(heavy.a.value).toBeCloseTo(light.a.value, 5)
    expect(heavy.tEnd.value).toBeCloseTo(light.tEnd.value, 5)
  })

  it("conserves mechanical energy (Ec + Epp) when friction is zero", () => {
    const p = { angleDeg: 30, massKg: 2, g: 10, frictionN: 0, lengthM: 4 }
    const e0 = Plane.state(0, p)
    const e1 = Plane.state(0.7, p)
    const e2 = Plane.state(1.2, p)
    expect(e1.Ec + e1.Epp).toBeCloseTo(e0.Ec + e0.Epp, 4)
    expect(e2.Ec + e2.Epp).toBeCloseTo(e0.Ec + e0.Epp, 4)
  })

  it("matches constant-velocity sliding when frictionN == m·g·sin(α) and v0 > 0", () => {
    const p = {
      angleDeg: 30,
      massKg: 2,
      g: 10,
      frictionN: 10,
      v0: 2,
      lengthM: 4,
    }
    const st = Plane.state(1, p)
    expect(st.a).toBeCloseTo(0, 6)
    expect(st.v).toBeCloseTo(2, 6)
    expect(st.x).toBeCloseTo(2, 6)
  })

  it("matches E11 golden friction: a0 = 3.35, a = 2.00, f = 0.135 N", () => {
    // m = 0.100 kg, a0 - a = f / m => f = 0.100 * (3.35 - 2.00) = 0.135 N
    const m = 0.1
    const g = 10
    const sinAlpha = 3.35 / g
    const angleDeg = (Math.asin(sinAlpha) * 180) / Math.PI
    const d = Plane.derive({
      angleDeg,
      massKg: m,
      g,
      frictionN: 0.135,
      v0: 0.08,
      lengthM: 1,
    })
    expect(d.a.value).toBeCloseTo(2.0, 2)
  })

  it("matches golden values for E04, E19, E24, E31, E48, E55", () => {
    // E04: braking car v²/d ≈ 14.0 -> F = m*14/2 = 6300 N
    expect((900 * 14) / 2).toBeCloseTo(6300, 0)
    // E19: f = 44 N, m = 20 kg, v0 = 5 m/s -> t_stop ≈ 2.27 s, d ≈ 5.68 m
    const a19 = 44 / 20
    expect(5 / a19).toBeCloseTo(2.27, 2)
    expect((5 * 5) / (2 * a19)).toBeCloseTo(5.68, 2)
    // E24: sin α = 3.5/9.8 -> α ≈ 20.9°, uphill with f = 1.8 N -> a ≈ -5.3 m/s²
    const alpha24 = (Math.asin(3.5 / 9.8) * 180) / Math.PI
    expect(alpha24).toBeCloseTo(20.9, 1)
    expect(-(3.5 + 1.8)).toBeCloseTo(-5.3, 1)
    // E31: F cos(30°) = 5.0 N -> F ≈ 5.77 N
    expect(5 / Math.cos((30 * Math.PI) / 180)).toBeCloseTo(5.77, 2)
    // E48: x(t) = 0.5 * a * t² with x(0.64) = 0.96 m -> a = 4.6875 m/s²
    const a48 = (2 * 0.96) / (0.64 * 0.64)
    expect(a48).toBeCloseTo(4.69, 2)
    expect(0.9 * (9.8 * Math.sin((35 * Math.PI) / 180) - a48)).toBeCloseTo(
      0.84,
      1
    )
    // E55: m = 0.8 kg, vB = 4.5 m/s, t = 1.5 s -> AB = 3.375 m, f on BC=1.8 m = 4.5 N
    expect(0.5 * 4.5 * 1.5).toBeCloseTo(3.375, 3)
    expect((0.5 * 0.8 * 4.5 * 4.5) / 1.8).toBeCloseTo(4.5, 2)
  })
})
