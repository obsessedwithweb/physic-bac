import { E10_MISTAKE_RULES } from "@/engine/diagnose"
import type { E10Variant } from "@/engine/generate/e10"
import { formatNumber } from "@/engine/units"
import type { Pattern, Step } from "@/engine/patterns/types"

export const F9: Pattern<E10Variant> = {
  id: "F9",
  titleAr: "استغلال بيان a = f(v)",
  triggers: [
    "يمثّل البيان تغيّرات التسارع بدلالة السرعة",
    "عيّن بيانياً قيمتي g و v_L",
  ],
  notToConfuseWith: ["F2"],
  needs: ["graph"],
  gives: ["g", "v_lim", "A"],
  visual: "falling-body",
  steps(ctx: E10Variant): Step[] {
    const { derived, graph } = ctx
    const g = derived.g_prime.value
    const vLim = derived.v_lim.value
    const A = derived.A.value

    return [
      {
        id: "f9-read-g",
        kind: "read-graph",
        titleAr: "قراءة g من الترتيب عند المبدأ",
        promptAr:
          "اقرأ قيمة شدة مجال الجاذبية g من تقاطع المستقيم مع محور التراتيب (v = 0).",
        interaction: {
          type: "number",
          labelAr: "قيمة g",
          tex: "g",
          unit: "m/s^2",
          tolerance: graph.aTolerance,
          placeholder: "مثال: 10",
        },
        expected: g,
        solutionTex: `a(0) = g = ${formatNumber(g)}\\,\\mathrm{m/s^2}`,
        solutionAr: `عند v = 0 يعطي البيان a₀ = g = ${formatNumber(g)} m/s².`,
        hints: [
          "انظر إلى النقطة التي يلمس فيها المستقيم محور التراتيب العمودي.",
          "عند v = 0 تصبح المعادلة a = B = g.",
          `اقرأ قيمة a فوق v = 0 باستعمال السلم (كل مربع رئيسي = ${graph.yMajorStep} m/s²).`,
          `الجواب الصحيح: g = ${formatNumber(g)} m/s².`,
        ],
        highlight: ["graph-intercept"],
        diagnose: [
          {
            id: "swapped-intercept-and-slope",
            compute: (p) => (p.m * p.g) / p.k,
            feedbackAr:
              "قرأت السرعة الحدية v_ℓ بدل g. تُقرأ g عند v = 0 على محور التراتيب.",
            show: "graph-intercept",
          },
        ],
      },
      {
        id: "f9-read-vlim",
        kind: "read-graph",
        titleAr: "قراءة السرعة الحدية v_ℓ",
        promptAr:
          "اقرأ قيمة السرعة الحدية v_ℓ من تقاطع المستقيم مع محور الفواصل (a = 0).",
        interaction: {
          type: "number",
          labelAr: "قيمة v_ℓ",
          tex: "v_{\\ell}",
          unit: "m/s",
          tolerance: graph.vTolerance,
          placeholder: "مثال: 12,5",
        },
        expected: vLim,
        solutionTex: `a = 0 \\implies v_{\\ell} = ${formatNumber(vLim)}\\,\\mathrm{m/s}`,
        solutionAr: `في النظام الدائم ينعدم التسارع (a = 0)، فيتقاطع المستقيم مع محور السرعة عند v_ℓ = ${formatNumber(vLim)} m/s.`,
        hints: [
          "انظر إلى نقطة تقاطع المستقيم مع المحور الأفقي (a = 0).",
          "السرعة الحدية هي السرعة عندما ينعدم التسارع.",
          `استعمل السلم الأفقي (كل مربع رئيسي = ${graph.xMajorStep} m/s).`,
          `الجواب الصحيح: v_ℓ = ${formatNumber(vLim)} m/s.`,
        ],
        highlight: ["graph-root"],
        diagnose: [E10_MISTAKE_RULES.swappedInterceptAndVlForVl()],
      },
      {
        id: "f9-slope",
        kind: "compute",
        titleAr: "حساب ميل المستقيم A = -k/m",
        promptAr: "احسب معامل توجيه المستقيم A = Δa / Δv بوحدة s⁻¹:",
        interaction: {
          type: "number",
          labelAr: "الميل A",
          tex: "A",
          unit: "s^{-1}",
          tolerance: 0.04,
          placeholder: "مثال: -0,8",
        },
        expected: A,
        solutionTex: `A = \\frac{0 - ${formatNumber(g)}}{${formatNumber(vLim)} - 0} = ${formatNumber(A)}\\,\\mathrm{s^{-1}}`,
        solutionAr: `الميل سالب لأن المستقيم متناقص: A = -g / v_ℓ = ${formatNumber(A)} s⁻¹.`,
        hints: [
          "اختر نقطتين واضحتين مثل (0, g) و (v_ℓ, 0).",
          "الميل يساوي فرق التراتيب مقسوماً على فرق الفواصل.",
          `احسب (0 - ${formatNumber(g)}) / (${formatNumber(vLim)} - 0).`,
          `الجواب الصحيح: A = ${formatNumber(A)} s⁻¹.`,
        ],
        highlight: ["graph-slope", "graph-line"],
        diagnose: [
          E10_MISTAKE_RULES.lostSignOfA(),
          E10_MISTAKE_RULES.didNotDivideByMForA(),
          E10_MISTAKE_RULES.swappedInterceptAndSlopeForA(),
          E10_MISTAKE_RULES.readGridSquaresNotUnitsForA(graph),
        ],
      },
    ]
  },
  recipeAr: [
    "نطابق العبارة النظرية a = -(k/m)v + g مع معادلة المستقيم a = A·v + B.",
    "نقرأ g = a(0) من التقاطع مع محور التراتيب.",
    "نقرأ v_ℓ من التقاطع مع محور الفواصل (a = 0).",
    "نحسب الميل A = Δa / Δv = -g / v_ℓ لاستنتاج k/m.",
  ],
}
