export interface ExamQuestionSpec {
  id: string
  promptAr: string
  symbolTex: string
  unitTex: string
  metric: "a0" | "v_lim" | "k" | "Pi" | "tau"
  /** Relative tolerance fraction (e.g. 0.05 = 5%) */
  relTol: number
  /** Minimum absolute tolerance floor */
  absTolFloor: number
  hintAr: string
  decimals?: number
}

export interface VerticalFallExamSpec {
  slug: string
  href: string
  titleAr: string
  headerLabel: string
  generatorId: "e10" | "e13" | "e54" | "e58"
  plotKind: "av" | "vt"
  showTauTool?: boolean
  statementBodyAr: string
  questions: ExamQuestionSpec[]
}

export const WAVE_1_EXAMS: VerticalFallExamSpec[] = [
  {
    slug: "parachute",
    href: "/mechanics/exams/E10/",
    titleAr: "المظلي ومنحنى التسارع",
    headerLabel: "تمرين تطبيقي · المظلي ومنحنى التسارع",
    generatorId: "e10",
    plotKind: "av",
    statementBodyAr: "يسقط مظلي دون سرعة ابتدائية باحتكاك خطي وتُهمل دافعة أرخميدس.",
    questions: [
      {
        id: "a0",
        promptAr: "عيّن بيانياً قيمة التسارع الابتدائي للمظلي.",
        symbolTex: "a_0",
        unitTex: "\\mathrm{m/s^2}",
        metric: "a0",
        relTol: 0.04,
        absTolFloor: 0.4,
        hintAr: "اقرأ نقطة تقاطع المستقيم مع محور التسارع عندما تكون السرعة معدومة.",
      },
      {
        id: "vlim",
        promptAr: "عيّن بيانياً قيمة السرعة الحدية للمظلي.",
        symbolTex: "v_{\\ell}",
        unitTex: "\\mathrm{m/s}",
        metric: "v_lim",
        relTol: 0.04,
        absTolFloor: 0.5,
        hintAr: "السرعة الحدية هي نقطة تقاطع المستقيم مع محور السرعة عندما ينعدم التسارع.",
      },
      {
        id: "k",
        promptAr: "احسب قيمة معامل الاحتكاك الخطي للهواء.",
        symbolTex: "k",
        unitTex: "\\mathrm{kg/s}",
        metric: "k",
        relTol: 0.04,
        absTolFloor: 1,
        hintAr: "في النظام الدائم ينعدم التسارع، إذن حاصل قسمة الثقل على السرعة الحدية يعطي معامل الاحتكاك.",
      },
    ],
  },
  {
    slug: "falling-body-air",
    href: "/mechanics/exams/falling-body-air/",
    titleAr: "سقوط الجسم وتأثير الهواء",
    headerLabel: "تمرين تطبيقي · سقوط الجسم في الهواء",
    generatorId: "e13",
    plotKind: "vt",
    statementBodyAr: "يسقط جسم صلب شاقولياً في الهواء باحتكاك خطي مع أخذ دافعة أرخميدس بعين الاعتبار.",
    questions: [
      {
        id: "vlim",
        promptAr: "عيّن بيانياً قيمة السرعة الحدية للجسم.",
        symbolTex: "v_{\\ell}",
        unitTex: "\\mathrm{m/s}",
        metric: "v_lim",
        relTol: 0.05,
        absTolFloor: 0.06,
        hintAr: "اقرأ قيمة المستقيم المقارب الأفقي الذي تثبت عنده السرعة في النظام الدائم.",
        decimals: 3,
      },
      {
        id: "Pi",
        promptAr: "استنتج قيمة دافعة أرخميدس المؤثرة على الجسم.",
        symbolTex: "\\Pi",
        unitTex: "\\mathrm{N}",
        metric: "Pi",
        relTol: 0.05,
        absTolFloor: 0.002,
        hintAr: "استعمل العلاقة بين الكتلة والجاذبية والتسارع الابتدائي لحساب الدافعة.",
        decimals: 4,
      },
      {
        id: "k",
        promptAr: "احسب قيمة معامل الاحتكاك الخطي.",
        symbolTex: "k",
        unitTex: "\\mathrm{kg/s}",
        metric: "k",
        relTol: 0.05,
        absTolFloor: 0.008,
        hintAr: "في النظام الدائم تتحقق المساواة بين الثقل ومجموع الدافعة والاحتكاك.",
        decimals: 3,
      },
    ],
  },
  {
    slug: "light-sphere-drag",
    href: "/mechanics/exams/light-sphere-drag/",
    titleAr: "الكرة الخفيفة ودافعة أرخميدس",
    headerLabel: "تمرين تطبيقي · الكرة الخفيفة ودافعة أرخميدس",
    generatorId: "e54",
    plotKind: "vt",
    statementBodyAr: "تسقط كرة خفيفة شاقولياً في الهواء من السكون باحتكاك خطي ودافعة أرخميدس غير مهملة.",
    questions: [
      {
        id: "a0",
        promptAr: "احسب قيمة التسارع الابتدائي للكرة.",
        symbolTex: "a_0",
        unitTex: "\\mathrm{m/s^2}",
        metric: "a0",
        relTol: 0.05,
        absTolFloor: 0.3,
        hintAr: "لا تنس طرح دافعة أرخميدس من الثقل ثم القسمة على الكتلة.",
        decimals: 3,
      },
      {
        id: "vlim",
        promptAr: "عيّن بيانياً قيمة السرعة الحدية للكرة.",
        symbolTex: "v_{\\ell}",
        unitTex: "\\mathrm{m/s}",
        metric: "v_lim",
        relTol: 0.05,
        absTolFloor: 0.3,
        hintAr: "السرعة الحدية توافق السقف الأفقي لمنحنى السرعة.",
        decimals: 2,
      },
      {
        id: "k",
        promptAr: "احسب قيمة معامل الاحتكاك الخطي.",
        symbolTex: "k",
        unitTex: "\\mathrm{kg/s}",
        metric: "k",
        relTol: 0.05,
        absTolFloor: 0.0003,
        hintAr: "اطرح دافعة أرخميدس من الثقل ثم اقسم على السرعة الحدية.",
        decimals: 5,
      },
    ],
  },
  {
    slug: "air-balloon-fall",
    href: "/mechanics/exams/air-balloon-fall/",
    titleAr: "هبوط البالون والزمن المميز",
    headerLabel: "تمرين تطبيقي · هبوط البالون والزمن المميز",
    generatorId: "e58",
    plotKind: "vt",
    showTauTool: true,
    statementBodyAr: "يهبط بالون مطاطي مملوء بالهواء دون سرعة ابتدائية مع احتكاك خطي ودافعة أرخميدس.",
    questions: [
      {
        id: "tau",
        promptAr: "عيّن بيانياً قيمة الزمن المميز للحركة.",
        symbolTex: "\\tau",
        unitTex: "\\mathrm{s}",
        metric: "tau",
        relTol: 0.08,
        absTolFloor: 0.1,
        hintAr: "اقرأ فاصلة تقاطع المماس عند اللحظة صفر مع خط السرعة الحدية.",
        decimals: 2,
      },
      {
        id: "k",
        promptAr: "استنتج قيمة معامل الاحتكاك الخطي.",
        symbolTex: "k",
        unitTex: "\\mathrm{kg/s}",
        metric: "k",
        relTol: 0.06,
        absTolFloor: 0.002,
        hintAr: "في الاحتكاك الخطي يساوي الزمن المميز نسبة الكتلة إلى معامل الاحتكاك.",
        decimals: 3,
      },
      {
        id: "Pi",
        promptAr: "احسب شدة دافعة أرخميدس المؤثرة على البالون.",
        symbolTex: "\\Pi",
        unitTex: "\\mathrm{N}",
        metric: "Pi",
        relTol: 0.06,
        absTolFloor: 0.01,
        hintAr: "في النظام الدائم تتساوى دافعة أرخميدس والاحتكاك مع الثقل.",
        decimals: 3,
      },
    ],
  },
]

export function getExamBySlug(slug: string): VerticalFallExamSpec | undefined {
  return WAVE_1_EXAMS.find((e) => e.slug === slug)
}
