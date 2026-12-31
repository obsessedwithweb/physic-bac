export interface UnitOption {
  id: string
  tex: string
  labelAr: string
}

export interface KeypadConfig {
  id: string
  /** Keys are fixed across the entire chapter so they never hint at the expected answer. */
  allowNegative: boolean
  allowSciNotation: boolean
  allowDecimal: boolean
  unitOptions?: UnitOption[]
}

export const MECHANICS_KEYPAD_CONFIG: KeypadConfig = {
  id: "mechanics-plane",
  allowNegative: true,
  allowSciNotation: true,
  allowDecimal: true,
}

export const FORCE_UNIT_OPTIONS: UnitOption[] = [
  { id: "N", tex: "\\mathrm{N}", labelAr: "نيوتن" },
  { id: "N.s", tex: "\\mathrm{N\\cdot s}", labelAr: "نيوتن.ثانية" },
  { id: "kg/m", tex: "\\mathrm{kg/m}", labelAr: "كغ/م" },
  { id: "m/s2", tex: "\\mathrm{m/s^2}", labelAr: "م/ث²" },
]

export const ACCEL_UNIT_OPTIONS: UnitOption[] = [
  { id: "m/s2", tex: "\\mathrm{m/s^2}", labelAr: "م/ث²" },
  { id: "m/s", tex: "\\mathrm{m/s}", labelAr: "م/ث" },
  { id: "N", tex: "\\mathrm{N}", labelAr: "نيوتن" },
  { id: "s", tex: "\\mathrm{s}", labelAr: "ثانية" },
]

export const ORBIT_PERIOD_UNITS: UnitOption[] = [
  { id: "s", tex: "\\mathrm{s}", labelAr: "ثانية" },
  { id: "h", tex: "\\mathrm{h}", labelAr: "ساعة" },
  { id: "m", tex: "\\mathrm{m}", labelAr: "متر" },
  { id: "N", tex: "\\mathrm{N}", labelAr: "نيوتن" },
]

export const ORBIT_SPEED_UNITS: UnitOption[] = [
  { id: "m/s", tex: "\\mathrm{m/s}", labelAr: "م/ث" },
  { id: "km/s", tex: "\\mathrm{km/s}", labelAr: "كم/ث" },
  { id: "m/s2", tex: "\\mathrm{m/s^2}", labelAr: "م/ث²" },
  { id: "s", tex: "\\mathrm{s}", labelAr: "ثانية" },
]

export const ORBIT_MASS_UNITS: UnitOption[] = [
  { id: "kg", tex: "\\mathrm{kg}", labelAr: "كغ" },
  { id: "m3/s2", tex: "\\mathrm{m^3/s^2}", labelAr: "م³/ث²" },
  { id: "s2/m3", tex: "\\mathrm{s^2/m^3}", labelAr: "ث²/م³" },
  { id: "N", tex: "\\mathrm{N}", labelAr: "نيوتن" },
]

export const ORBIT_KEPLER_UNITS: UnitOption[] = [
  { id: "s2/m3", tex: "\\mathrm{s^2/m^3}", labelAr: "ث²/م³" },
  { id: "m3/s2", tex: "\\mathrm{m^3/s^2}", labelAr: "م³/ث²" },
  { id: "m/s2", tex: "\\mathrm{m/s^2}", labelAr: "م/ث²" },
  { id: "N", tex: "\\mathrm{N}", labelAr: "نيوتن" },
]

export const ORBIT_LENGTH_UNITS: UnitOption[] = [
  { id: "m", tex: "\\mathrm{m}", labelAr: "متر" },
  { id: "km", tex: "\\mathrm{km}", labelAr: "كم" },
  { id: "s", tex: "\\mathrm{s}", labelAr: "ثانية" },
  { id: "m/s", tex: "\\mathrm{m/s}", labelAr: "م/ث" },
]

export type KeypadKey =
  | "0"
  | "1"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | ","
  | "-"
  | "×10^"
  | "BACKSPACE"
  | "CLEAR"

/**
 * Pure, answer-independent keypad reducer.
 * Never takes `expected` as an argument — identical key presses always produce identical text.
 */
export function applyKeypadKey(current: string, key: KeypadKey): string {
  if (key === "CLEAR") return ""
  if (key === "BACKSPACE") {
    if (current.endsWith("×10^")) {
      return current.slice(0, -4)
    }
    return current.slice(0, -1)
  }
  if (key === "×10^") {
    if (current.includes("×10^")) return current
    return current.length === 0 ? "1×10^" : `${current}×10^`
  }
  if (key === ",") {
    // Allow decimal comma only in the mantissa (before ×10^)
    if (current.includes("×10^") || current.includes(",")) return current
    return current.length === 0 || current === "-"
      ? `${current}0,`
      : `${current},`
  }
  if (key === "-") {
    const expIdx = current.indexOf("×10^")
    if (expIdx !== -1) {
      const expPart = current.slice(expIdx + 4)
      const toggled = expPart.startsWith("-") ? expPart.slice(1) : `-${expPart}`
      return `${current.slice(0, expIdx + 4)}${toggled}`
    }
    return current.startsWith("-") ? current.slice(1) : `-${current}`
  }
  // Digit 0-9
  return `${current}${key}`
}

/**
 * Converts typed keypad string (e.g. "2,04×10^-4") into KaTeX string for live preview.
 */
export function toPreviewTex(raw: string): string {
  if (!raw) return ""
  const safe = raw.replace(/,/g, "{,}")
  const sciIdx = safe.indexOf("×10^")
  if (sciIdx === -1) return safe
  const mantissa = safe.slice(0, sciIdx)
  const exp = safe.slice(sciIdx + 4)
  return `${mantissa} \\times 10^{${exp || "\\square"}}`
}
