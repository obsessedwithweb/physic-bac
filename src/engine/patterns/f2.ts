import { E10_MISTAKE_RULES } from "@/engine/diagnose"
import type { E10Variant } from "@/engine/generate/e10"
import { formatNumber } from "@/engine/units"
import type { Pattern, Step } from "@/engine/patterns/types"

export const F2: Pattern<E10Variant> = {
  id: "F2",
  titleAr: "إيجاد المعادلة التفاضلية للسرعة",
  triggers: [
    "بيّن أن المعادلة التفاضلية للسرعة من الشكل",
    "جد المعادلة التفاضلية التي تحققها السرعة",
  ],
  notToConfuseWith: ["F9"],
  needs: ["m", "g", "k"],
  gives: ["A", "B"],
  visual: "falling-body",
  steps(ctx: E10Variant): Step[] {
    const { params, derived, graph } = ctx
    const A = derived.A.value
    const B = derived.B.value

    return [
      {
        id: "f2-system",
        kind: "choose-system",
        titleAr: "تحديد الجملة المدروسة",
        promptAr: "اختر الجملة المدروسة في نص التمرين.",
        interaction: {
          type: "choice",
          options: [
            { id: "parachutist", labelAr: "المظلي مع تجهيزه" },
            {
              id: "earth",
              labelAr: "الأرض",
              diagnosis: {
                id: "chose-earth-as-system",
                feedbackAr:
                  "الأرض هي المرجع وليست الجملة المتحركة التي ندرس حركتها.",
                show: "system-body",
              },
            },
            {
              id: "air",
              labelAr: "الهواء المحيط",
              diagnosis: {
                id: "chose-air-as-system",
                feedbackAr:
                  "الهواء يسبّب قوة الاحتكاك، والجملة المدروسة هي المظلي مع تجهيزه.",
                show: "system-body",
              },
            },
          ],
        },
        expected: "parachutist",
        solutionAr: "الجملة المدروسة: { المظلي + تجهيزه }.",
        hints: [
          "انظر إلى الجسم الذي نريد كتابة معادلة سرعته.",
          "الجملة المدروسة هي الجسم المتحرك فقط.",
          "ابدأ بـ: الجملة المدروسة: { المظلي مع تجهيزه }.",
          "الجواب الصحيح: المظلي مع تجهيزه.",
        ],
        highlight: ["system-body"],
        diagnose: [],
      },
      {
        id: "f2-frame",
        kind: "choose-frame",
        titleAr: "اختيار المرجع",
        promptAr: "أي مرجع يناسب دراسة حركة السقوط الشاقولي؟",
        interaction: {
          type: "choice",
          options: [
            { id: "ground", labelAr: "السطحي الأرضي (نعتبره غاليلياً)" },
            {
              id: "geo",
              labelAr: "الجيومركزي (مركزي أرضي)",
              diagnosis: {
                id: "wrong-frame-geo",
                feedbackAr:
                  "المرجع الجيومركزي للأقمار الصناعية. لسقوط قرب الأرض نستعمل السطحي الأرضي.",
                show: "frame-ground",
              },
            },
            {
              id: "helio",
              labelAr: "الهيليومركزي (مركزي شمسي)",
              diagnosis: {
                id: "wrong-frame-helio",
                feedbackAr:
                  "المرجع الهيليومركزي لحركة الكواكب حول الشمس وليس لسقوط مظلي.",
                show: "frame-ground",
              },
            },
          ],
        },
        expected: "ground",
        solutionAr:
          "المرجع: السطحي الأرضي، نعتبره غاليلياً لقصر مدة السقوط مقارنة بدوران الأرض.",
        hints: [
          "أين تتم حركة المظلي؟ قرب سطح الأرض.",
          "نختار المرجع السطحي الأرضي ونذكر سبب اعتباره غاليلياً.",
          "السطحي الأرضي غاليلي لأن مدة السقوط قصيرة جداً أمام 24 ساعة.",
          "الجواب الصحيح: السطحي الأرضي (نعتبره غاليلياً).",
        ],
        highlight: ["frame-ground"],
        diagnose: [],
      },
      {
        id: "f2-forces",
        kind: "place-forces",
        titleAr: "جرد القوى الخارجية",
        promptAr:
          "حدّد القوى الخارجية المطبّقة على المظلي أثناء السقوط (تُهمل دافعة أرخميدس).",
        interaction: {
          type: "multi-select",
          options: [
            { id: "P", labelAr: "الثقل", tex: "\\vec{P}" },
            { id: "f", labelAr: "الاحتكاك مع الهواء", tex: "\\vec{f}" },
            { id: "Pi", labelAr: "دافعة أرخميدس", tex: "\\vec{\\Pi}" },
            { id: "R", labelAr: "رد فعل السطح", tex: "\\vec{R}" },
          ],
          diagnoseSet(selected) {
            if (selected.includes("Pi")) {
              return {
                id: "added-buoyancy-when-neglected",
                feedbackAr:
                  "نصّ التمرين يقول «تُهمل دافعة أرخميدس»، لذا لا نرسم Π.",
                show: "force-Pi",
              }
            }
            if (selected.includes("R")) {
              return {
                id: "added-normal-reaction",
                feedbackAr:
                  "المظلي لا يلامس سطحاً صلباً، لذا لا توجد قوة رد فعل R.",
                show: "system-body",
              }
            }
            if (selected.length === 1 && selected[0] === "P") {
              return {
                id: "missing-drag-force",
                feedbackAr: "توجد مقاومة هواء f = k·v تعاكس الحركة.",
                show: "force-f",
              }
            }
            return null
          },
        },
        expected: ["P", "f"],
        solutionTex: "\\vec{P},\\; \\vec{f}",
        solutionAr:
          "القوى الخارجية: الثقل P نحو الأسفل، وقوة الاحتكاك f نحو الأعلى.",
        hints: [
          "اقرأ الجملة الأخيرة من المعطيات حول دافعة أرخميدس.",
          "المظلي في الهواء فيخضع لثقله وللاحتكاك فقط.",
          "اختر P و f واترك Π و R.",
          "الجواب الصحيح: P و f فقط.",
        ],
        highlight: ["force-P", "force-f"],
        diagnose: [],
      },
      {
        id: "f2-law",
        kind: "pick-law",
        titleAr: "اختيار القانون المناسب",
        promptAr: "أي علاقة شعاعية نطبّق لإيجاد المعادلة التفاضلية؟",
        interaction: {
          type: "choice",
          options: [
            {
              id: "newton2",
              labelAr: "القانون الثاني لنيوتن",
              tex: "\\sum \\vec{F}_{ext} = m\\,\\vec{a}_G",
            },
            {
              id: "newton1",
              labelAr: "مبدأ العطالة",
              tex: "\\sum \\vec{F}_{ext} = \\vec{0}",
              diagnosis: {
                id: "picked-first-law",
                feedbackAr:
                  "مبدأ العطالة يخص الحركة المستقيمة المنتظمة أو السكون، هنا التسارع غير معدوم.",
                show: "eq-ode",
              },
            },
            {
              id: "newton3",
              labelAr: "مبدأ الفعلين المتبادلين",
              tex: "\\vec{F}_{A/B} = -\\vec{F}_{B/A}",
              diagnosis: {
                id: "picked-third-law",
                feedbackAr:
                  "مبدأ الفعلين المتبادلين لا يربط محصلة القوى بالتسارع.",
                show: "eq-ode",
              },
            },
          ],
        },
        expected: "newton2",
        solutionTex:
          "\\sum \\vec{F}_{ext} = m\\,\\vec{a}_G \\implies \\vec{P} + \\vec{f} = m\\,\\vec{a}_G",
        solutionAr:
          "نطبّق القانون الثاني لنيوتن لأن مركز العطالة يتحرك بتسارع متغيّر.",
        hints: [
          "نحتاج علاقة تربط القوى بـ dv/dt.",
          "استعمل القانون الثاني لنيوتن في المرجع الغاليلي.",
          "اكتب: ΣF_ext = m·a_G ثم P + f = m·a_G.",
          "الجواب الصحيح: القانون الثاني لنيوتن.",
        ],
        highlight: ["eq-ode"],
        diagnose: [],
      },
      {
        id: "f2-project",
        kind: "project",
        titleAr: "الإسقاط على المحور Oz",
        promptAr:
          "المحور Oz موجّه نحو الأسفل (جهة الحركة). حدّد إشارة كل مسقط:",
        interaction: {
          type: "signs",
          terms: [
            { id: "P", tex: "P = m\\,g", labelAr: "مسقط الثقل" },
            { id: "f", tex: "f = k\\,v", labelAr: "مسقط الاحتكاك" },
          ],
        },
        expected: { P: "+", f: "-" },
        solutionTex: "mg - kv = m\\frac{dv}{dt}",
        solutionAr: "الثقل في جهة المحور (+) والاحتكاك يعاكس المحور (-).",
        hints: [
          "قارن جهة كل سهم في الشكل بجهة المحور Oz.",
          "شعاع في نفس جهة المحور يأخذ +، ومعاكسه يأخذ -.",
          "P نحو الأسفل (+) و f نحو الأعلى (-).",
          "الجواب الصحيح: P موجب (+)، f سالب (-).",
        ],
        highlight: ["axis-oz", "force-P", "force-f"],
        diagnose: [],
      },
      {
        id: "f2-build-eq",
        kind: "build-equation",
        titleAr: "بناء المعادلة التفاضلية",
        promptAr: "بقسمة طرفي المعادلة على m، أي معادلة تفاضلية نحصل عليها؟",
        interaction: {
          type: "choice",
          options: [
            {
              id: "correct",
              labelAr: "قسمة صحيحة على m",
              tex: "\\frac{dv}{dt} = -\\frac{k}{m}v + g",
            },
            {
              id: "no-div",
              labelAr: "معادلة غير مقسومة على m",
              tex: "\\frac{dv}{dt} = -kv + mg",
              diagnosis: {
                id: "did-not-divide-by-m",
                feedbackAr: "نسيت قسمة جميع حدود الطرف الأيمن على الكتلة m.",
                show: "eq-ode",
              },
            },
            {
              id: "wrong-sign",
              labelAr: "إشارة الاحتكاك موجبة",
              tex: "\\frac{dv}{dt} = +\\frac{k}{m}v + g",
              diagnosis: {
                id: "lost-sign-of-a",
                feedbackAr:
                  "إشارة الاحتكاك سالبة لأنه يعاكس الحركة نحو الأسفل.",
                show: "force-f",
              },
            },
          ],
        },
        expected: "correct",
        solutionTex: "\\frac{dv}{dt} = -\\frac{k}{m}\\,v + g",
        solutionAr: "نقسم mg - kv = m(dv/dt) على m فنجد dv/dt = -(k/m)v + g.",
        hints: [
          "يجب أن يكون معامل dv/dt مساوياً للواحد.",
          "اقسم كل حد على m.",
          "mg/m = g و (-kv)/m = -(k/m)v.",
          "الجواب الصحيح: dv/dt = -(k/m)v + g.",
        ],
        highlight: ["eq-ode", "graph-line"],
        diagnose: [],
      },
      {
        id: "f2-conclude",
        kind: "conclude",
        titleAr: "المطابقة وحساب A و B",
        promptAr: `بمطابقة المعادلة مع dv/dt = A·v + B (حيث m = ${formatNumber(params.m)} kg، k = ${formatNumber(params.k)} kg/s، g = ${formatNumber(params.g)} m/s²)، أدخل قيمتي A و B:`,
        interaction: {
          type: "number-pair",
          fields: [
            {
              key: "A",
              labelAr: "المعامل A",
              tex: "A",
              unit: "s^{-1}",
              tolerance: 0.03,
            },
            {
              key: "B",
              labelAr: "الحد الثابت B",
              tex: "B",
              unit: "m/s^2",
              tolerance: 0.1,
            },
          ],
        },
        expected: { A, B },
        solutionTex: `A = -\\frac{k}{m} = ${formatNumber(A)}\\,\\mathrm{s^{-1}},\\quad B = g = ${formatNumber(B)}\\,\\mathrm{m/s^2}`,
        solutionAr: `بالمطابقة نجد A = -k/m = ${formatNumber(A)} s⁻¹ و B = g = ${formatNumber(B)} m/s².`,
        hints: [
          "انتبه لإشارة السالب أمام معامل v.",
          "A هو معامل v، و B هو الحد المستقل عن v.",
          `احسب -${formatNumber(params.k)} / ${formatNumber(params.m)} لـ A.`,
          `الجواب الصحيح: A = ${formatNumber(A)} و B = ${formatNumber(B)}.`,
        ],
        highlight: ["eq-ode", "graph-line", "graph-slope"],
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
    "الجملة المدروسة (المظلي + تجهيزه) والمرجع السطحي الأرضي الغاليلي.",
    "القوى الخارجية: الثقل P نحو الأسفل والاحتكاك f نحو الأعلى.",
    "القانون الثاني لنيوتن: ΣF_ext = m·a_G ثم الإسقاط على Oz نحو الأسفل.",
    "القسمة على m ثم المطابقة مع dv/dt = A·v + B (A = -k/m، B = g).",
  ],
}
