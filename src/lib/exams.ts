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
  generatorId:
    | "e10"
    | "e13"
    | "e54"
    | "e58"
    | "e06"
    | "e14"
    | "e21"
    | "e32"
    | "e25"
    | "e29"
    | "e39"
    | "e56"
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
    statementBodyAr:
      "يسقط مظلي دون سرعة ابتدائية باحتكاك خطي وتُهمل دافعة أرخميدس.",
    questions: [
      {
        id: "a0",
        promptAr: "عيّن بيانياً قيمة التسارع الابتدائي للمظلي.",
        symbolTex: "a_0",
        unitTex: "\\mathrm{m/s^2}",
        metric: "a0",
        relTol: 0.04,
        absTolFloor: 0.4,
        hintAr:
          "اقرأ نقطة تقاطع المستقيم مع محور التسارع عندما تكون السرعة معدومة.",
      },
      {
        id: "vlim",
        promptAr: "عيّن بيانياً قيمة السرعة الحدية للمظلي.",
        symbolTex: "v_{\\ell}",
        unitTex: "\\mathrm{m/s}",
        metric: "v_lim",
        relTol: 0.04,
        absTolFloor: 0.5,
        hintAr:
          "السرعة الحدية هي نقطة تقاطع المستقيم مع محور السرعة عندما ينعدم التسارع.",
      },
      {
        id: "k",
        promptAr: "احسب قيمة معامل الاحتكاك الخطي للهواء.",
        symbolTex: "k",
        unitTex: "\\mathrm{kg/s}",
        metric: "k",
        relTol: 0.04,
        absTolFloor: 1,
        hintAr:
          "في النظام الدائم ينعدم التسارع، إذن حاصل قسمة الثقل على السرعة الحدية يعطي معامل الاحتكاك.",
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
    statementBodyAr:
      "يسقط جسم صلب شاقولياً في الهواء باحتكاك خطي مع أخذ دافعة أرخميدس بعين الاعتبار.",
    questions: [
      {
        id: "vlim",
        promptAr: "عيّن بيانياً قيمة السرعة الحدية للجسم.",
        symbolTex: "v_{\\ell}",
        unitTex: "\\mathrm{m/s}",
        metric: "v_lim",
        relTol: 0.05,
        absTolFloor: 0.06,
        hintAr:
          "اقرأ قيمة المستقيم المقارب الأفقي الذي تثبت عنده السرعة في النظام الدائم.",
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
        hintAr:
          "استعمل العلاقة بين الكتلة والجاذبية والتسارع الابتدائي لحساب الدافعة.",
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
        hintAr:
          "في النظام الدائم تتحقق المساواة بين الثقل ومجموع الدافعة والاحتكاك.",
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
    statementBodyAr:
      "تسقط كرة خفيفة شاقولياً في الهواء من السكون باحتكاك خطي ودافعة أرخميدس غير مهملة.",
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
    statementBodyAr:
      "يهبط بالون مطاطي مملوء بالهواء دون سرعة ابتدائية مع احتكاك خطي ودافعة أرخميدس.",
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
        hintAr:
          "في الاحتكاك الخطي يساوي الزمن المميز نسبة الكتلة إلى معامل الاحتكاك.",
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

export const WAVE_2_EXAMS: VerticalFallExamSpec[] = [
  {
    slug: "huygens-balloon",
    href: "/mechanics/exams/huygens-balloon/",
    titleAr: "تجربة هويغنز وسقوط البالون",
    headerLabel: "تمرين تطبيقي · تجربة هويغنز",
    generatorId: "e06",
    plotKind: "vt",
    showTauTool: true,
    statementBodyAr:
      "يُدرس سقوط بالون في الهواء بنموذج احتكاك خطي وتُهمل دافعة أرخميدس.",
    questions: [
      {
        id: "vlim",
        promptAr: "عيّن بيانياً قيمة السرعة الحدية للبالون.",
        symbolTex: "v_{\\ell}",
        unitTex: "\\mathrm{m/s}",
        metric: "v_lim",
        relTol: 0.06,
        absTolFloor: 0.15,
        hintAr: "اقرأ السقف الأفقي لمنحنى السرعة في النظام الدائم.",
        decimals: 2,
      },
      {
        id: "tau",
        promptAr: "عيّن بيانياً قيمة الزمن المميز للحركة.",
        symbolTex: "\\tau",
        unitTex: "\\mathrm{s}",
        metric: "tau",
        relTol: 0.08,
        absTolFloor: 0.05,
        hintAr: "اقرأ فاصلة تقاطع المماس عند اللحظة صفر مع خط السرعة الحدية.",
        decimals: 2,
      },
      {
        id: "k",
        promptAr: "احسب قيمة معامل الاحتكاك الخطي.",
        symbolTex: "k",
        unitTex: "\\mathrm{kg/s}",
        metric: "k",
        relTol: 0.06,
        absTolFloor: 0.008,
        hintAr: "استعمل العلاقة بين الكتلة والزمن المميز في الاحتكاك الخطي.",
        decimals: 3,
      },
    ],
  },
  {
    slug: "webcam-fall-study",
    href: "/mechanics/exams/webcam-fall-study/",
    titleAr: "تجربة الكاميرا وسرعة السقوط",
    headerLabel: "تمرين تطبيقي · دراسة سرعة السقوط",
    generatorId: "e14",
    plotKind: "vt",
    showTauTool: true,
    statementBodyAr:
      "سُجّلت حركة سقوط جسم صلب في الهواء باحتكاك خطي ودون دافعة أرخميدس.",
    questions: [
      {
        id: "vlim",
        promptAr: "عيّن بيانياً قيمة السرعة الحدية للجسم.",
        symbolTex: "v_{\\ell}",
        unitTex: "\\mathrm{m/s}",
        metric: "v_lim",
        relTol: 0.05,
        absTolFloor: 0.8,
        hintAr: "السرعة الحدية توافق المستقيم المقارب الأفقي للمنحنى.",
        decimals: 2,
      },
      {
        id: "a0",
        promptAr: "حدّد قيمة التسارع الابتدائي عند اللحظة صفر.",
        symbolTex: "a_0",
        unitTex: "\\mathrm{m/s^2}",
        metric: "a0",
        relTol: 0.06,
        absTolFloor: 0.5,
        hintAr:
          "عند إهمال الدافعة والانطلاق من السكون يساوي التسارع الابتدائي الجاذبية الأرضية.",
        decimals: 2,
      },
      {
        id: "tau",
        promptAr: "استنتج قيمة الزمن المميز للحركة.",
        symbolTex: "\\tau",
        unitTex: "\\mathrm{s}",
        metric: "tau",
        relTol: 0.08,
        absTolFloor: 0.2,
        hintAr:
          "اقسم السرعة الحدية على التسارع الابتدائي أو اقرأ تقاطع المماس.",
        decimals: 2,
      },
    ],
  },
  {
    slug: "rubber-ball-quadratic",
    href: "/mechanics/exams/rubber-ball-quadratic/",
    titleAr: "الكرة المطاطية والاحتكاك التربيعي",
    headerLabel: "تمرين تطبيقي · الاحتكاك التربيعي",
    generatorId: "e21",
    plotKind: "vt",
    statementBodyAr:
      "تسقط كرة مطاطية في الهواء باحتكاك تربيعي مع أخذ دافعة أرخميدس بعين الاعتبار.",
    questions: [
      {
        id: "vlim",
        promptAr: "عيّن بيانياً قيمة السرعة الحدية للكرة.",
        symbolTex: "v_{\\ell}",
        unitTex: "\\mathrm{m/s}",
        metric: "v_lim",
        relTol: 0.06,
        absTolFloor: 0.4,
        hintAr: "اقرأ السقف الأفقي لمنحنى السرعة في النظام الدائم.",
        decimals: 2,
      },
      {
        id: "Pi",
        promptAr: "احسب قيمة دافعة أرخميدس المؤثرة على الكرة.",
        symbolTex: "\\Pi",
        unitTex: "\\mathrm{N}",
        metric: "Pi",
        relTol: 0.08,
        absTolFloor: 0.00003,
        hintAr: "استعمل الكتلة الحجمية للهواء وحجم الكرة والجاذبية الأرضية.",
        decimals: 5,
      },
      {
        id: "k",
        promptAr: "احسب قيمة معامل الاحتكاك التربيعي.",
        symbolTex: "k",
        unitTex: "\\mathrm{kg/m}",
        metric: "k",
        relTol: 0.08,
        absTolFloor: 0.00005,
        hintAr:
          "في الاحتكاك التربيعي اقسم محصلة الثقل والدافعة على مربع السرعة الحدية.",
        decimals: 5,
      },
    ],
  },
  {
    slug: "hailstone-fall",
    href: "/mechanics/exams/hailstone-fall/",
    titleAr: "سقوط حبة البرد",
    headerLabel: "تمرين تطبيقي · سقوط حبة البرد",
    generatorId: "e32",
    plotKind: "vt",
    statementBodyAr:
      "تسقط حبة برد كروية في الهواء باحتكاك تربيعي وتُهمل دافعة أرخميدس في دراسة السرعة الحدية.",
    questions: [
      {
        id: "vlim",
        promptAr: "عيّن بيانياً قيمة السرعة الحدية لحبة البرد.",
        symbolTex: "v_{\\ell}",
        unitTex: "\\mathrm{m/s}",
        metric: "v_lim",
        relTol: 0.05,
        absTolFloor: 1.0,
        hintAr: "اقرأ قيمة المستقيم المقارب الأفقي لمنحنى السرعة.",
        decimals: 1,
      },
      {
        id: "k",
        promptAr: "احسب قيمة معامل الاحتكاك التربيعي.",
        symbolTex: "k",
        unitTex: "\\mathrm{kg/m}",
        metric: "k",
        relTol: 0.08,
        absTolFloor: 0.00003,
        hintAr: "عند إهمال الدافعة اقسم الثقل على مربع السرعة الحدية.",
        decimals: 5,
      },
      {
        id: "a0",
        promptAr: "حدّد قيمة التسارع الابتدائي عند اللحظة صفر.",
        symbolTex: "a_0",
        unitTex: "\\mathrm{m/s^2}",
        metric: "a0",
        relTol: 0.05,
        absTolFloor: 0.4,
        hintAr:
          "عند الانطلاق من السكون وإهمال الدافعة يساوي التسارع الابتدائي الجاذبية الأرضية.",
        decimals: 2,
      },
    ],
  },
]

export const WAVE_3_EXAMS: VerticalFallExamSpec[] = [
  {
    slug: "ball-velocity-plateau",
    href: "/mechanics/exams/ball-velocity-plateau/",
    titleAr: "كيف تستقرّ سرعة الكرة؟",
    headerLabel: "تمرين تطبيقي · استقرار سرعة الكرة",
    generatorId: "e25",
    plotKind: "vt",
    showTauTool: true,
    statementBodyAr: "تسقط كرية في الهواء باحتكاك خطي وتُهمل دافعة أرخميدس.",
    questions: [
      {
        id: "vlim",
        promptAr: "عيّن بيانياً قيمة السرعة الحدية للكرية.",
        symbolTex: "v_{\\ell}",
        unitTex: "\\mathrm{m/s}",
        metric: "v_lim",
        relTol: 0.05,
        absTolFloor: 0.8,
        hintAr: "اقرأ قيمة المستقيم المقارب الأفقي الذي تؤول إليه السرعة.",
        decimals: 2,
      },
      {
        id: "a0",
        promptAr: "حدّد قيمة التسارع الابتدائي للكرية.",
        symbolTex: "a_0",
        unitTex: "\\mathrm{m/s^2}",
        metric: "a0",
        relTol: 0.06,
        absTolFloor: 0.5,
        hintAr:
          "عند إهمال الدافعة والانطلاق من السكون يساوي التسارع الابتدائي الجاذبية الأرضية.",
        decimals: 2,
      },
      {
        id: "k",
        promptAr: "احسب قيمة معامل الاحتكاك الخطي.",
        symbolTex: "k",
        unitTex: "\\mathrm{kg/s}",
        metric: "k",
        relTol: 0.06,
        absTolFloor: 0.001,
        hintAr: "في النظام الدائم اقسم الثقل على السرعة الحدية.",
        decimals: 4,
      },
    ],
  },
  {
    slug: "helicopter-parachute-drop",
    href: "/mechanics/exams/helicopter-parachute-drop/",
    titleAr: "قفزة المظلي من المروحية",
    headerLabel: "تمرين تطبيقي · قفزة المظلي",
    generatorId: "e29",
    plotKind: "vt",
    showTauTool: true,
    statementBodyAr:
      "يهبط مظلي من مروحية ساكنة دون سرعة ابتدائية باحتكاك خطي وتُهمل الدافعة.",
    questions: [
      {
        id: "vlim",
        promptAr: "استخرج من البيان قيمة السرعة الحدية للمظلي.",
        symbolTex: "v_{\\ell}",
        unitTex: "\\mathrm{m/s}",
        metric: "v_lim",
        relTol: 0.05,
        absTolFloor: 2,
        hintAr: "اقرأ السقف الأفقي لمنحنى السرعة في النظام الدائم.",
        decimals: 1,
      },
      {
        id: "tau",
        promptAr: "عيّن بيانياً الزمن المميز للحركة.",
        symbolTex: "\\tau",
        unitTex: "\\mathrm{s}",
        metric: "tau",
        relTol: 0.08,
        absTolFloor: 0.3,
        hintAr: "اقرأ فاصلة تقاطع المماس الابتدائي مع خط السرعة الحدية.",
        decimals: 2,
      },
      {
        id: "k",
        promptAr: "احسب معامل الاحتكاك الخطي للهواء.",
        symbolTex: "k",
        unitTex: "\\mathrm{kg/s}",
        metric: "k",
        relTol: 0.06,
        absTolFloor: 0.8,
        hintAr: "استعمل العلاقة بين الكتلة والزمن المميز في الاحتكاك الخطي.",
        decimals: 2,
      },
    ],
  },
  {
    slug: "small-ball-fall",
    href: "/mechanics/exams/small-ball-fall/",
    titleAr: "كرية تهبط في الهواء",
    headerLabel: "تمرين تطبيقي · هبوط الكرية",
    generatorId: "e39",
    plotKind: "vt",
    showTauTool: true,
    statementBodyAr:
      "تُترك كرية تسقط شاقولياً في الهواء دون سرعة ابتدائية باحتكاك خطي ودون دافعة.",
    questions: [
      {
        id: "vlim",
        promptAr: "عيّن بيانياً السرعة الحدية للكرية.",
        symbolTex: "v_{\\ell}",
        unitTex: "\\mathrm{m/s}",
        metric: "v_lim",
        relTol: 0.05,
        absTolFloor: 0.1,
        hintAr: "السرعة الحدية توافق المستقيم المقارب الأفقي للمنحنى.",
        decimals: 2,
      },
      {
        id: "tau",
        promptAr: "استنتج قيمة الزمن المميز للحركة.",
        symbolTex: "\\tau",
        unitTex: "\\mathrm{s}",
        metric: "tau",
        relTol: 0.08,
        absTolFloor: 0.02,
        hintAr: "اقرأ فاصلة تقاطع المماس عند اللحظة صفر مع خط السرعة الحدية.",
        decimals: 2,
      },
      {
        id: "a0",
        promptAr: "حدّد قيمة التسارع الابتدائي للكرية.",
        symbolTex: "a_0",
        unitTex: "\\mathrm{m/s^2}",
        metric: "a0",
        relTol: 0.05,
        absTolFloor: 0.4,
        hintAr: "عند إهمال الدافعة يساوي التسارع الابتدائي قيمة الجاذبية.",
        decimals: 2,
      },
    ],
  },
  {
    slug: "weather-probe-fall",
    href: "/mechanics/exams/weather-probe-fall/",
    titleAr: "هبوط مسبار الأرصاد الجوية",
    headerLabel: "تمرين تطبيقي · مسبار الأرصاد",
    generatorId: "e56",
    plotKind: "vt",
    statementBodyAr:
      "يهبط مسبار أرصاد بمظلة في الهواء باحتكاك تربيعي مع أخذ دافعة أرخميدس بعين الاعتبار.",
    questions: [
      {
        id: "a0",
        promptAr: "احسب التسارع الابتدائي للمسبار.",
        symbolTex: "a_0",
        unitTex: "\\mathrm{m/s^2}",
        metric: "a0",
        relTol: 0.05,
        absTolFloor: 0.3,
        hintAr: "اطرح دافعة أرخميدس من الثقل ثم اقسم الناتج على الكتلة.",
        decimals: 2,
      },
      {
        id: "vlim",
        promptAr: "عيّن بيانياً السرعة الحدية للمسبار.",
        symbolTex: "v_{\\ell}",
        unitTex: "\\mathrm{m/s}",
        metric: "v_lim",
        relTol: 0.06,
        absTolFloor: 0.2,
        hintAr: "اقرأ السقف الأفقي لمنحنى السرعة في النظام الدائم.",
        decimals: 2,
      },
      {
        id: "k",
        promptAr: "احسب معامل الاحتكاك التربيعي للهواء.",
        symbolTex: "k",
        unitTex: "\\mathrm{kg/m}",
        metric: "k",
        relTol: 0.06,
        absTolFloor: 0.08,
        hintAr:
          "في الاحتكاك التربيعي اقسم محصلة الثقل والدافعة على مربع السرعة الحدية.",
        decimals: 2,
      },
    ],
  },
]

export const EXTRA_VERTICAL_FALL_EXAMS: VerticalFallExamSpec[] = [
  ...WAVE_2_EXAMS,
  ...WAVE_3_EXAMS,
]

export const ALL_VERTICAL_FALL_EXAMS: VerticalFallExamSpec[] = [
  ...WAVE_1_EXAMS,
  ...WAVE_2_EXAMS,
  ...WAVE_3_EXAMS,
]

export function getExamBySlug(slug: string): VerticalFallExamSpec | undefined {
  return ALL_VERTICAL_FALL_EXAMS.find((e) => e.slug === slug)
}
