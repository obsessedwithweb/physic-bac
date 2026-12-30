import {
  DIM_NONE,
  dimDiv,
  dimEq,
  dimMul,
  dimPow,
  formatNumber,
  type Dim,
} from "@/engine/units"

export interface QuantityDef {
  tex: string
  dim: Dim
  unit: string
}

export type QuantityDefMap = Record<string, QuantityDef>
export type ValueMap = Record<string, number>

export interface Expr {
  readonly kind: string
  evaluate(values: ValueMap): number
  toTex(defs?: QuantityDefMap): string
  toTexWith(values: ValueMap, defs?: QuantityDefMap): string
  dim(defs: QuantityDefMap): Dim
}

function wrapAddSub(expr: Expr, tex: string): string {
  return expr.kind === "add" || expr.kind === "sub"
    ? `\\left(${tex}\\right)`
    : tex
}

export function num(value: number): Expr {
  return {
    kind: "num",
    evaluate: () => value,
    toTex: () => formatNumber(value),
    toTexWith: () => formatNumber(value),
    dim: () => DIM_NONE,
  }
}

export function sym(id: string, fallbackTex?: string): Expr {
  return {
    kind: "sym",
    evaluate: (values) => {
      if (!(id in values)) {
        throw new Error(`Missing value for symbol "${id}"`)
      }
      return values[id]
    },
    toTex: (defs) => defs?.[id]?.tex ?? fallbackTex ?? id,
    toTexWith: (values) => {
      if (!(id in values)) return fallbackTex ?? id
      return formatNumber(values[id])
    },
    dim: (defs) => {
      if (!(id in defs)) {
        throw new Error(`Missing dimension for symbol "${id}"`)
      }
      return defs[id].dim
    },
  }
}

export function neg(operand: Expr): Expr {
  return {
    kind: "neg",
    evaluate: (values) => -operand.evaluate(values),
    toTex: (defs) => `-${wrapAddSub(operand, operand.toTex(defs))}`,
    toTexWith: (values, defs) =>
      `-${wrapAddSub(operand, operand.toTexWith(values, defs))}`,
    dim: (defs) => operand.dim(defs),
  }
}

export function add(left: Expr, right: Expr): Expr {
  return {
    kind: "add",
    evaluate: (values) => left.evaluate(values) + right.evaluate(values),
    toTex: (defs) => `${left.toTex(defs)} + ${right.toTex(defs)}`,
    toTexWith: (values, defs) =>
      `${left.toTexWith(values, defs)} + ${right.toTexWith(values, defs)}`,
    dim: (defs) => {
      const ld = left.dim(defs)
      const rd = right.dim(defs)
      if (!dimEq(ld, rd)) {
        throw new Error("Dimension mismatch in addition")
      }
      return ld
    },
  }
}

export function sub(left: Expr, right: Expr): Expr {
  return {
    kind: "sub",
    evaluate: (values) => left.evaluate(values) - right.evaluate(values),
    toTex: (defs) =>
      `${left.toTex(defs)} - ${wrapAddSub(right, right.toTex(defs))}`,
    toTexWith: (values, defs) =>
      `${left.toTexWith(values, defs)} - ${wrapAddSub(right, right.toTexWith(values, defs))}`,
    dim: (defs) => {
      const ld = left.dim(defs)
      const rd = right.dim(defs)
      if (!dimEq(ld, rd)) {
        throw new Error("Dimension mismatch in subtraction")
      }
      return ld
    },
  }
}

export function mul(...factors: Expr[]): Expr {
  return {
    kind: "mul",
    evaluate: (values) =>
      factors.reduce((acc, f) => acc * f.evaluate(values), 1),
    toTex: (defs) =>
      factors.map((f) => wrapAddSub(f, f.toTex(defs))).join(" \\cdot "),
    toTexWith: (values, defs) =>
      factors
        .map((f) => wrapAddSub(f, f.toTexWith(values, defs)))
        .join(" \\cdot "),
    dim: (defs) =>
      factors.reduce((acc, f) => dimMul(acc, f.dim(defs)), DIM_NONE),
  }
}

export function div(numerator: Expr, denominator: Expr): Expr {
  return {
    kind: "div",
    evaluate: (values) =>
      numerator.evaluate(values) / denominator.evaluate(values),
    toTex: (defs) =>
      `\\frac{${numerator.toTex(defs)}}{${denominator.toTex(defs)}}`,
    toTexWith: (values, defs) =>
      `\\frac{${numerator.toTexWith(values, defs)}}{${denominator.toTexWith(values, defs)}}`,
    dim: (defs) => dimDiv(numerator.dim(defs), denominator.dim(defs)),
  }
}

export function pow(base: Expr, exponent: Expr): Expr {
  return {
    kind: "pow",
    evaluate: (values) => base.evaluate(values) ** exponent.evaluate(values),
    toTex: (defs) =>
      `{${wrapAddSub(base, base.toTex(defs))}}^{${exponent.toTex(defs)}}`,
    toTexWith: (values, defs) =>
      `{${wrapAddSub(base, base.toTexWith(values, defs))}}^{${exponent.toTexWith(values, defs)}}`,
    dim: (defs) => {
      const expDim = exponent.dim(defs)
      if (!dimEq(expDim, DIM_NONE)) {
        throw new Error("Exponent must be dimensionless")
      }
      return dimPow(base.dim(defs), exponent.evaluate({}))
    },
  }
}

export function sqrt(operand: Expr): Expr {
  return {
    kind: "sqrt",
    evaluate: (values) => Math.sqrt(operand.evaluate(values)),
    toTex: (defs) => `\\sqrt{${operand.toTex(defs)}}`,
    toTexWith: (values, defs) => `\\sqrt{${operand.toTexWith(values, defs)}}`,
    dim: (defs) => dimPow(operand.dim(defs), 0.5),
  }
}

export function root3(operand: Expr): Expr {
  return {
    kind: "root3",
    evaluate: (values) => Math.cbrt(operand.evaluate(values)),
    toTex: (defs) => `\\sqrt[3]{${operand.toTex(defs)}}`,
    toTexWith: (values, defs) =>
      `\\sqrt[3]{${operand.toTexWith(values, defs)}}`,
    dim: (defs) => dimPow(operand.dim(defs), 1 / 3),
  }
}

export function sin(operand: Expr): Expr {
  return {
    kind: "sin",
    evaluate: (values) => Math.sin(operand.evaluate(values)),
    toTex: (defs) => `\\sin\\left(${operand.toTex(defs)}\\right)`,
    toTexWith: (values, defs) =>
      `\\sin\\left(${operand.toTexWith(values, defs)}\\right)`,
    dim: (defs) => {
      if (!dimEq(operand.dim(defs), DIM_NONE)) {
        throw new Error("sin argument must be dimensionless")
      }
      return DIM_NONE
    },
  }
}

export function cos(operand: Expr): Expr {
  return {
    kind: "cos",
    evaluate: (values) => Math.cos(operand.evaluate(values)),
    toTex: (defs) => `\\cos\\left(${operand.toTex(defs)}\\right)`,
    toTexWith: (values, defs) =>
      `\\cos\\left(${operand.toTexWith(values, defs)}\\right)`,
    dim: (defs) => {
      if (!dimEq(operand.dim(defs), DIM_NONE)) {
        throw new Error("cos argument must be dimensionless")
      }
      return DIM_NONE
    },
  }
}

export interface FormulaDef {
  id: string
  lhsTex: string
  expr: Expr
  expectedDim: Dim
  unit: string
  tex(defs?: QuantityDefMap): string
  texWith(values: ValueMap, defs?: QuantityDefMap): string
  value(values: ValueMap): number
  dim(defs: QuantityDefMap): Dim
}

export function def(
  id: string,
  lhsTex: string,
  expr: Expr,
  expectedDim: Dim,
  unit: string
): FormulaDef {
  return {
    id,
    lhsTex,
    expr,
    expectedDim,
    unit,
    tex: (defs) => `${lhsTex} = ${expr.toTex(defs)}`,
    texWith: (values, defs) => {
      const val = expr.evaluate(values)
      return `${lhsTex} = ${expr.toTexWith(values, defs)} = ${formatNumber(val)}`
    },
    value: (values) => expr.evaluate(values),
    dim: (defs) => expr.dim(defs),
  }
}

/**
 * Checks whether two expressions evaluate identically across deterministic sample points.
 */
export function areExprsEquivalent(
  a: Expr,
  b: Expr,
  ranges: Record<string, [number, number]>,
  samples = 12,
  relTol = 1e-6
): boolean {
  const keys = Object.keys(ranges)
  // Deterministic linear congruential sequence for repeatability in tests.
  let state = 1337
  const rand = () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 0xffffffff
  }

  for (let i = 0; i < samples; i++) {
    const sample: ValueMap = {}
    for (const key of keys) {
      const [min, max] = ranges[key]
      sample[key] = min + (max - min) * rand()
    }
    const va = a.evaluate(sample)
    const vb = b.evaluate(sample)
    if (!Number.isFinite(va) || !Number.isFinite(vb)) return false
    const scale = Math.max(1, Math.abs(va), Math.abs(vb))
    if (Math.abs(va - vb) > relTol * scale) return false
  }
  return true
}
