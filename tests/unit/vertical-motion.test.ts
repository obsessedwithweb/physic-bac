import { describe, expect, it } from "vitest"

import {
  VerticalMotion,
  type VerticalMotionParams,
} from "@/engine/physics/vertical-motion"

describe("VerticalMotion physics model", () => {
  it("matches E10 golden values (linear drag, buoyancy off, m=100, k=80, g=10)", () => {
    const p: VerticalMotionParams = {
      drag: "linear",
      buoyancy: "off",
      m: 100,
      k: 80,
      g: 10,
      v0: 0,
      rhoF: 0,
      volume: 0,
    }
    const d = VerticalMotion.derive(p)

    expect(d.a0.value).toBeCloseTo(10, 6)
    expect(d.v_lim.value).toBeCloseTo(12.5, 6)
    expect(d.tau.value).toBeCloseTo(1.25, 6)
    expect(d.A.value).toBeCloseTo(-0.8, 6)
    expect(d.B.value).toBeCloseTo(10, 6)

    // At t = 0: v = 0, a = g = 10, f = 0 so only P acts
    const s0 = VerticalMotion.state(0, p)
    expect(s0.v).toBeCloseTo(0, 6)
    expect(s0.a).toBeCloseTo(10, 6)
    expect(s0.x).toBeCloseTo(0, 6)
    const f0 = VerticalMotion.forces(0, p)
    expect(f0.find((f) => f.id === "P")?.vector.y).toBeCloseTo(1000, 6)
    expect(f0.find((f) => f.id === "f")?.vector.y ?? 0).toBeCloseTo(0, 6)
    expect(f0.find((f) => f.id === "Pi")).toBeUndefined()

    // At t = tau: v = v_lim * (1 - e^-1)
    const sTau = VerticalMotion.state(1.25, p)
    expect(sTau.v).toBeCloseTo(12.5 * (1 - Math.exp(-1)), 5)

    // At large t: v -> v_lim and a -> 0
    const sInf = VerticalMotion.state(20, p)
    expect(sInf.v).toBeCloseTo(12.5, 4)
    expect(sInf.a).toBeCloseTo(0, 4)
  })

  it("reduces to exact free fall when k -> 0 and buoyancy is off", () => {
    const p: VerticalMotionParams = {
      drag: "none",
      buoyancy: "off",
      m: 10,
      k: 0,
      g: 9.8,
      v0: 2,
      rhoF: 0,
      volume: 0,
    }
    const t = 3
    const s = VerticalMotion.state(t, p)
    expect(s.a).toBeCloseTo(9.8, 6)
    expect(s.v).toBeCloseTo(2 + 9.8 * t, 6)
    expect(s.x).toBeCloseTo(2 * t + 0.5 * 9.8 * t * t, 6)
  })

  it("matches analytical v_l * tanh(g' t / v_l) for quadratic drag with v0 = 0", () => {
    const p: VerticalMotionParams = {
      drag: "quadratic",
      buoyancy: "on",
      m: 0.5,
      k: 0.02,
      g: 9.8,
      v0: 0,
      rhoF: 1.2,
      volume: 0.05,
    }
    const d = VerticalMotion.derive(p)
    const gPrime = p.g * (1 - (p.rhoF * p.volume) / p.m)
    const vl = Math.sqrt((p.m * gPrime) / p.k)

    expect(d.v_lim.value).toBeCloseTo(vl, 5)
    for (const t of [0.2, 0.5, 1, 2, 4]) {
      const s = VerticalMotion.state(t, p)
      const exact = vl * Math.tanh((gPrime * t) / vl)
      expect(s.v).toBeCloseTo(exact, 3)
    }
  })

  it("points drag opposite to motion when body is thrown upward (down while rising, up while falling)", () => {
    // Downward positive axis: throwing upward means v0 < 0
    const p: VerticalMotionParams = {
      drag: "linear",
      buoyancy: "off",
      m: 2,
      k: 1,
      g: 10,
      v0: -15,
      rhoF: 0,
      volume: 0,
    }
    const fRise = VerticalMotion.forces(0, p).find((f) => f.id === "f")
    expect(fRise).toBeDefined()
    expect(fRise!.vector.y).toBeGreaterThan(0) // points downward while rising

    const fFall = VerticalMotion.forces(5, p).find((f) => f.id === "f")
    expect(fFall).toBeDefined()
    expect(fFall!.vector.y).toBeLessThan(0) // points upward while falling
  })

  it("computes E13/E54/E58 style buoyancy & linear drag golden values", () => {
    // E54-style: g=9.8, buoyancy on, verify a0 = (mg - Pi)/m and k = (mg - Pi)/v_l
    const p: VerticalMotionParams = {
      drag: "linear",
      buoyancy: "on",
      m: 0.0042,
      k: 3.48e-3,
      g: 9.8,
      v0: 0,
      rhoF: 1.3,
      volume: 5.8e-4,
    }
    const d = VerticalMotion.derive(p)
    const pi = p.rhoF * p.volume * p.g
    expect(d.Pi.value).toBeCloseTo(pi, 6)
    expect(d.a0.value).toBeCloseTo((p.m * p.g - pi) / p.m, 5)
    expect(d.v_lim.value).toBeCloseTo((p.m * p.g - pi) / p.k, 5)
  })
})
