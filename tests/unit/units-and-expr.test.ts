import { describe, expect, it } from "vitest"

import {
  DIM_ACCEL,
  DIM_FORCE,
  DIM_LENGTH,
  DIM_MASS,
  DIM_NONE,
  DIM_TIME,
  DIM_VELOCITY,
  dimDiv,
  dimEq,
  dimMul,
  dimPow,
  dimToTex,
  formatNumber,
  parseNumber,
} from "@/engine/units"
import {
  add,
  areExprsEquivalent,
  cos,
  def,
  div,
  mul,
  neg,
  num,
  pow,
  root3,
  sin,
  sqrt,
  sub,
  sym,
} from "@/engine/expr"

describe("units and dimensions", () => {
  it("computes derived dimensions accurately", () => {
    expect(dimEq(dimDiv(DIM_LENGTH, DIM_TIME), DIM_VELOCITY)).toBe(true)
    expect(dimEq(dimDiv(DIM_VELOCITY, DIM_TIME), DIM_ACCEL)).toBe(true)
    expect(dimEq(dimMul(DIM_MASS, DIM_ACCEL), DIM_FORCE)).toBe(true)
    expect(dimEq(dimPow(DIM_TIME, -1), { M: 0, L: 0, T: -1 })).toBe(true)
    expect(dimEq(dimDiv(DIM_FORCE, DIM_FORCE), DIM_NONE)).toBe(true)
    expect(dimToTex(DIM_VELOCITY)).toBe("L\\,T^{-1}")
    expect(dimToTex(DIM_NONE)).toBe("1")
  })

  it("formats numbers with Western digits and decimal comma", () => {
    expect(formatNumber(12.5)).toBe("12,5")
    expect(formatNumber(6.67e-11, 3)).toBe("6,67 \\times 10^{-11}")
    expect(formatNumber(-0.8)).toBe("-0,8")
    expect(formatNumber(100)).toBe("100")
    expect(formatNumber(0)).toBe("0")
    expect(formatNumber(-0)).toBe("0")
  })

  it("parses both decimal comma and decimal point inputs", () => {
    expect(parseNumber("12,5")).toBe(12.5)
    expect(parseNumber("12.5")).toBe(12.5)
    expect(parseNumber(" -0,8 ")).toBe(-0.8)
    expect(parseNumber("6,67e-11")).toBeCloseTo(6.67e-11, 15)
    expect(parseNumber("abc")).toBeNull()
    expect(parseNumber("")).toBeNull()
  })
})

describe("formula tree (expr)", () => {
  const quantityDefs = {
    m: { tex: "m", dim: DIM_MASS, unit: "kg" },
    g: { tex: "g", dim: DIM_ACCEL, unit: "m/s^2" },
    k: { tex: "k", dim: { M: 1, L: 0, T: -1 }, unit: "kg/s" },
    v: { tex: "v", dim: DIM_VELOCITY, unit: "m/s" },
    rho_f: { tex: "\\rho_f", dim: { M: 1, L: -3, T: 0 }, unit: "kg/m^3" },
    rho_s: { tex: "\\rho_s", dim: { M: 1, L: -3, T: 0 }, unit: "kg/m^3" },
    alpha: { tex: "\\alpha", dim: DIM_NONE, unit: "rad" },
    r: { tex: "r", dim: DIM_LENGTH, unit: "m" },
    V: { tex: "V", dim: { M: 0, L: 3, T: 0 }, unit: "m^3" },
  }

  it("evaluates, renders symbolic & substituted TeX, and checks dimension of v_lim", () => {
    const vLim = def(
      "v_lim",
      "v_{\\ell}",
      div(
        mul(sym("m"), sym("g"), sub(num(1), div(sym("rho_f"), sym("rho_s")))),
        sym("k")
      ),
      DIM_VELOCITY,
      "m/s"
    )

    const values = { m: 100, g: 10, rho_f: 0, rho_s: 1000, k: 80 }
    expect(vLim.value(values)).toBeCloseTo(12.5, 6)
    expect(dimEq(vLim.dim(quantityDefs), DIM_VELOCITY)).toBe(true)
    expect(vLim.tex()).toContain("v_{\\ell}")
    expect(vLim.texWith(values, quantityDefs)).toContain("100")
    expect(vLim.texWith(values, quantityDefs)).toContain("80")
  })

  it("checks dimension of tau = m/k and supports all required operators", () => {
    const tau = def("tau", "\\tau", div(sym("m"), sym("k")), DIM_TIME, "s")
    expect(dimEq(tau.dim(quantityDefs), DIM_TIME)).toBe(true)
    expect(tau.value({ m: 100, k: 80 })).toBeCloseTo(1.25, 6)

    const expr = add(
      neg(mul(num(2), sin(sym("alpha")))),
      add(cos(sym("alpha")), add(sqrt(pow(num(4), num(2))), root3(num(8))))
    )
    expect(expr.evaluate({ alpha: 0 })).toBeCloseTo(1 + 4 + 2, 6)
  })

  it("checks algebraic equivalence across random value sets", () => {
    const a = add(mul(neg(div(sym("k"), sym("m"))), sym("v")), sym("g"))
    const b = sub(sym("g"), div(mul(sym("k"), sym("v")), sym("m")))
    const wrong = add(mul(div(sym("k"), sym("m")), sym("v")), sym("g"))

    expect(
      areExprsEquivalent(a, b, {
        k: [10, 200],
        m: [20, 150],
        v: [0, 30],
        g: [9.5, 10.5],
      })
    ).toBe(true)

    expect(
      areExprsEquivalent(a, wrong, {
        k: [10, 200],
        m: [20, 150],
        v: [1, 30],
        g: [9.5, 10.5],
      })
    ).toBe(false)
  })
})
