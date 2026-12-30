export interface Dim {
  M: number
  L: number
  T: number
}

export interface Quantity {
  id: string
  tex: string
  nameAr: string
  dim: Dim
  unit: string
  value: number
}

export const DIM_NONE: Dim = { M: 0, L: 0, T: 0 }
export const DIM_MASS: Dim = { M: 1, L: 0, T: 0 }
export const DIM_LENGTH: Dim = { M: 0, L: 1, T: 0 }
export const DIM_TIME: Dim = { M: 0, L: 0, T: 1 }
export const DIM_VELOCITY: Dim = { M: 0, L: 1, T: -1 }
export const DIM_ACCEL: Dim = { M: 0, L: 1, T: -2 }
export const DIM_FORCE: Dim = { M: 1, L: 1, T: -2 }
export const DIM_ENERGY: Dim = { M: 1, L: 2, T: -2 }
export const DIM_GRAV_CONST: Dim = { M: -1, L: 3, T: -2 }
export const DIM_KEPLER_RATIO: Dim = { M: 0, L: -3, T: 2 }
export const DIM_DENSITY: Dim = { M: 1, L: -3, T: 0 }
export const DIM_VOLUME: Dim = { M: 0, L: 3, T: 0 }
export const DIM_LINEAR_DRAG: Dim = { M: 1, L: 0, T: -1 }
export const DIM_QUAD_DRAG: Dim = { M: 1, L: -1, T: 0 }
export const DIM_RATE: Dim = { M: 0, L: 0, T: -1 }

export function dimMul(a: Dim, b: Dim): Dim {
  return { M: a.M + b.M, L: a.L + b.L, T: a.T + b.T }
}

export function dimDiv(a: Dim, b: Dim): Dim {
  return { M: a.M - b.M, L: a.L - b.L, T: a.T - b.T }
}

export function dimPow(a: Dim, exp: number): Dim {
  return { M: a.M * exp, L: a.L * exp, T: a.T * exp }
}

export function dimEq(a: Dim, b: Dim, eps = 1e-9): boolean {
  return (
    Math.abs(a.M - b.M) < eps &&
    Math.abs(a.L - b.L) < eps &&
    Math.abs(a.T - b.T) < eps
  )
}

export function dimToTex(dim: Dim): string {
  const parts: string[] = []
  const entries: Array<[string, number]> = [
    ["M", dim.M],
    ["L", dim.L],
    ["T", dim.T],
  ]
  for (const [symbol, power] of entries) {
    if (Math.abs(power) < 1e-9) continue
    if (Math.abs(power - 1) < 1e-9) {
      parts.push(symbol)
    } else {
      const rounded = Number.isInteger(power)
        ? String(power)
        : String(Number(power.toFixed(2)))
      parts.push(`${symbol}^{${rounded}}`)
    }
  }
  return parts.length > 0 ? parts.join("\\,") : "1"
}

/**
 * Formats a number with Western digits (0-9) and a decimal comma,
 * using scientific notation a × 10^n for very small or very large magnitudes.
 */
export function formatNumber(value: number, sigFigs = 3): string {
  if (!Number.isFinite(value)) return "—"
  if (value === 0 || Object.is(value, -0)) return "0"

  const sign = value < 0 ? "-" : ""
  const abs = Math.abs(value)

  if (abs < 1e-3 || abs >= 1e5) {
    const exp = Math.floor(Math.log10(abs))
    const mantissa = abs / 10 ** exp
    const formattedMantissa = Number(mantissa.toPrecision(sigFigs))
      .toString()
      .replace(".", ",")
    return `${sign}${formattedMantissa} \\times 10^{${exp}}`
  }

  const rounded = Number(abs.toPrecision(sigFigs))
  const text = rounded.toString().replace(".", ",")
  return `${sign}${text}`
}

/**
 * Plain-text screen version using Unicode × and superscript digits where appropriate,
 * for non-KaTeX labels and SVG text.
 */
export function formatPlainNumber(value: number, sigFigs = 3): string {
  if (!Number.isFinite(value)) return "—"
  if (value === 0 || Object.is(value, -0)) return "0"

  const sign = value < 0 ? "-" : ""
  const abs = Math.abs(value)
  if (abs < 1e-3 || abs >= 1e5) {
    const exp = Math.floor(Math.log10(abs))
    const mantissa = Number((abs / 10 ** exp).toPrecision(sigFigs))
      .toString()
      .replace(".", ",")
    return `${sign}${mantissa}×10^${exp}`
  }
  return `${sign}${Number(abs.toPrecision(sigFigs)).toString().replace(".", ",")}`
}

/**
 * Accepts decimal comma (12,5), decimal point (12.5), JS exponent (2,04e-4),
 * or textbook scientific notation (2,04×10^-4, 2.04*10^-4, 2.04x10^-4).
 */
export function parseNumber(raw: string): number | null {
  const cleaned = raw
    .trim()
    .replace(/\s+/g, "")
    .replace(/,/g, ".")
    .replace(/×|\*/g, "x")
    .replace(/−/g, "-")
  if (!cleaned) return null

  const sciMatch = cleaned.match(/^([+-]?\d+(?:\.\d+)?)[xX]10\^?([+-]?\d+)$/)
  if (sciMatch) {
    const mantissa = Number(sciMatch[1])
    const exp = Number(sciMatch[2])
    const result = mantissa * 10 ** exp
    return Number.isFinite(result) ? result : null
  }

  const num = Number(cleaned)
  return Number.isFinite(num) ? num : null
}
