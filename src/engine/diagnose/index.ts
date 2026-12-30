import type { ExamGraphScale } from "@/engine/measure/graph"
import {
  VerticalMotion,
  type VerticalMotionParams,
} from "@/engine/physics/vertical-motion"

export type SceneRef =
  | "system-body"
  | "frame-ground"
  | "axis-oz"
  | "force-P"
  | "force-f"
  | "force-Pi"
  | "eq-ode"
  | "graph-intercept"
  | "graph-root"
  | "graph-slope"
  | "graph-line"

export interface MistakeRule<P = VerticalMotionParams> {
  id: string
  compute(params: P): number | string
  feedbackAr: string
  show?: SceneRef
}

export interface DiagnosisResult {
  id: string
  feedbackAr: string
  show?: SceneRef
}

export const E10_MISTAKE_RULES = {
  lostSignOfA: (): MistakeRule => ({
    id: "lost-sign-of-a",
    compute: (params) => params.k / params.m,
    feedbackAr:
      "أضعت إشارة السالب أمام A: الاحتكاك يعاكس الحركة لذا A = -k/m سالب والمستقيم متناقص.",
    show: "graph-slope",
  }),

  didNotDivideByMForA: (): MistakeRule => ({
    id: "did-not-divide-by-m",
    compute: (params) => -params.k,
    feedbackAr:
      "نسيت القسمة على الكتلة m عند عزل dv/dt: يجب أن تكون المعادلة dv/dt = -(k/m)v + g.",
    show: "eq-ode",
  }),

  swappedInterceptAndSlopeForA: (): MistakeRule => ({
    id: "swapped-intercept-and-slope",
    compute: (params) => VerticalMotion.derive(params).B.value,
    feedbackAr:
      "خلطت بين الترتيب عند المبدأ B = g والميل A = -k/m. اقرأ الميل من نقطتين على المستقيم.",
    show: "graph-intercept",
  }),

  swappedInterceptAndVlForVl: (): MistakeRule => ({
    id: "swapped-intercept-and-slope",
    compute: (params) => VerticalMotion.derive(params).g_prime.value,
    feedbackAr:
      "قرأت الترتيب عند المبدأ (g) بدل السرعة الحدية. تُقرأ v_ℓ عند تقاطع المستقيم مع محور الفواصل (a = 0).",
    show: "graph-root",
  }),

  readGridSquaresNotUnitsForA: (graph: ExamGraphScale): MistakeRule => ({
    id: "read-grid-squares-not-units",
    compute: (params) => {
      const d = VerticalMotion.derive(params)
      const squaresY = d.g_prime.value / graph.yMajorStep
      const squaresX = d.v_lim.value / graph.xMajorStep
      return -squaresY / squaresX
    },
    feedbackAr:
      "حسبت الميل بالمربعات بدل الوحدات: اضرب عدد المربعات في سلم كل محور قبل القسمة.",
    show: "graph-slope",
  }),

  forgotBuoyancyForVl: (): MistakeRule => ({
    id: "forgot-buoyancy",
    compute: (params) => (params.m * params.g) / params.k,
    feedbackAr:
      "أهملت دافعة أرخميدس Π رغم وجودها في المعطيات. راجع مخطط القوى.",
    show: "force-Pi",
  }),

  forgotBuoyancyForA0: (): MistakeRule => ({
    id: "forgot-buoyancy-a0",
    compute: (params) => params.g,
    feedbackAr:
      "أهملت دافعة أرخميدس عند اللحظة صفر، لذلك كتبت g بدل a0 = g − Π/m.",
    show: "force-Pi",
  }),

  forgotBuoyancyForK: (): MistakeRule => ({
    id: "forgot-buoyancy-k",
    compute: (params) => {
      const d = VerticalMotion.derive(params)
      return (params.m * params.g) / d.v_lim.value
    },
    feedbackAr:
      "نسيت طرح دافعة أرخميدس Π عند حساب k في النظام الدائم: k = (mg − Π) / vℓ.",
    show: "force-Pi",
  }),

  readLastPointNotAsymptote: (): MistakeRule => ({
    id: "read-last-point",
    compute: (params) => {
      const d = VerticalMotion.derive(params)
      return VerticalMotion.state(2 * d.tau.value, params).v
    },
    feedbackAr: "قرأت نقطة قبل الاستقرار بدل المستقيم المقارب الأفقي vℓ.",
    show: "graph-root",
  }),
}

export function diagnoseValue(
  studentValue: number,
  rules: MistakeRule[],
  params: VerticalMotionParams,
  relTol = 0.03
): DiagnosisResult | null {
  for (const rule of rules) {
    const predicted = rule.compute(params)
    if (typeof predicted !== "number") continue
    const scale = Math.max(0.05, Math.abs(predicted))
    if (Math.abs(studentValue - predicted) <= relTol * scale) {
      return { id: rule.id, feedbackAr: rule.feedbackAr, show: rule.show }
    }
  }
  return null
}
