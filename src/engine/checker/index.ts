import { diagnoseValue, type DiagnosisResult } from "@/engine/diagnose"
import { isWithinBand } from "@/engine/measure/graph"
import { parseNumber } from "@/engine/units"
import type { Step } from "@/engine/patterns/types"
import type { VerticalMotionParams } from "@/engine/physics/vertical-motion"

export interface CheckResult {
  correct: boolean
  diagnosis: DiagnosisResult | null
  feedbackAr: string
}

function normalizeNumericInput(val: number | string): number | null {
  if (typeof val === "number") return Number.isFinite(val) ? val : null
  return parseNumber(val)
}

export function checkStep(
  step: Step,
  answer: unknown,
  params?: VerticalMotionParams
): CheckResult {
  if (step.interaction.type === "choice") {
    const selected = String(answer ?? "")
    const expected = String(step.expected)
    if (selected === expected) {
      return {
        correct: true,
        diagnosis: null,
        feedbackAr: "صحيح. انتقل إلى الخطوة التالية.",
      }
    }
    const opt = step.interaction.options.find((o) => o.id === selected)
    return {
      correct: false,
      diagnosis: opt?.diagnosis ?? null,
      feedbackAr:
        opt?.diagnosis?.feedbackAr ?? "اختيار غير صحيح. استعن بالتلميح التالي.",
    }
  }

  if (step.interaction.type === "multi-select") {
    const selected = Array.isArray(answer)
      ? [...new Set(answer.map(String))].sort()
      : []
    const expected = Array.isArray(step.expected)
      ? [...new Set(step.expected.map(String))].sort()
      : []
    const exactMatch =
      selected.length === expected.length &&
      selected.every((v, idx) => v === expected[idx])
    if (exactMatch) {
      return {
        correct: true,
        diagnosis: null,
        feedbackAr: "ممتاز، القوى الممثّلة صحيحة.",
      }
    }
    const diag = step.interaction.diagnoseSet?.(selected) ?? null
    return {
      correct: false,
      diagnosis: diag,
      feedbackAr:
        diag?.feedbackAr ?? "مجموعة القوى غير مكتملة أو تحتوي على قوة زائدة.",
    }
  }

  if (step.interaction.type === "signs") {
    const student = (answer ?? {}) as Record<string, string>
    const expected = step.expected as Record<string, "+" | "-">
    const keys = Object.keys(expected)
    const allCorrect = keys.every((k) => student[k] === expected[k])
    if (allCorrect) {
      return {
        correct: true,
        diagnosis: null,
        feedbackAr: "إسقاط صحيح على المحور الموجه نحو الأسفل.",
      }
    }
    const bothPositive = keys.every((k) => student[k] === "+")
    return {
      correct: false,
      diagnosis: bothPositive
        ? {
            id: "wrong-projection-sign",
            feedbackAr:
              "ليست كل القوى في جهة المحور: الثقل نحو الأسفل (+) أما الاحتكاك فنحو الأعلى (-).",
            show: "force-f",
          }
        : null,
      feedbackAr: "راجع جهة كل شعاع مقارنة بجهة المحور الموجه نحو الأسفل.",
    }
  }

  if (step.interaction.type === "number") {
    const num = normalizeNumericInput(answer as number | string)
    const expected = step.expected as number
    if (num === null) {
      return {
        correct: false,
        diagnosis: null,
        feedbackAr: "أدخل قيمة عددية صحيحة (يمكن استخدام الفاصلة أو النقطة).",
      }
    }
    if (isWithinBand(num, expected, step.interaction.tolerance)) {
      return {
        correct: true,
        diagnosis: null,
        feedbackAr: "قيمة صحيحة ضمن مجال القراءة المقبول.",
      }
    }
    const diag = params ? diagnoseValue(num, step.diagnose, params) : null
    return {
      correct: false,
      diagnosis: diag,
      feedbackAr:
        diag?.feedbackAr ??
        "القيمة بعيدة عن النتيجة المتوقعة. تحقّق من التلميح.",
    }
  }

  if (step.interaction.type === "number-pair") {
    const record = (answer ?? {}) as Record<string, number | string>
    const expected = step.expected as Record<string, number>
    let allCorrect = true
    let firstDiag: DiagnosisResult | null = null

    for (const field of step.interaction.fields) {
      const val = normalizeNumericInput(record[field.key])
      if (val === null) {
        return {
          correct: false,
          diagnosis: null,
          feedbackAr: `أدخل قيمة عددية للحقل ${field.labelAr}.`,
        }
      }
      if (!isWithinBand(val, expected[field.key], field.tolerance)) {
        allCorrect = false
        if (!firstDiag && params && field.key === "A") {
          firstDiag = diagnoseValue(val, step.diagnose, params)
        }
      }
    }

    if (allCorrect) {
      return {
        correct: true,
        diagnosis: null,
        feedbackAr: "المطابقة صحيحة تماماً.",
      }
    }
    return {
      correct: false,
      diagnosis: firstDiag,
      feedbackAr: firstDiag?.feedbackAr ?? "تحقّق من إشارة وقيمة كل من A و B.",
    }
  }

  return { correct: false, diagnosis: null, feedbackAr: "نوع سؤال غير مدعوم." }
}
