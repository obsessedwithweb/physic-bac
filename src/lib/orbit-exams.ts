import type { OrbitExamDiagramKind } from "@/components/exam/OrbitExamFigures"
import type { GraphPoint } from "@/components/inputs/GraphReader"
import {
  ACCEL_UNIT_OPTIONS,
  FORCE_UNIT_OPTIONS,
  ORBIT_KEPLER_UNITS,
  ORBIT_LENGTH_UNITS,
  ORBIT_MASS_UNITS,
  ORBIT_PERIOD_UNITS,
  ORBIT_SPEED_UNITS,
  type UnitOption,
} from "@/components/inputs/keypad-config"
import { CircularOrbit, EllipticOrbit, GRAV_G } from "@/engine/physics/orbits"

export interface OrbitExamNumericQuestion {
  kind: "numeric"
  id: string
  promptAr: string
  symbolTex: string
  expected: number
  tolerance: number
  unitOptions: UnitOption[]
  correctUnit: string
  hintAr: string
  decimals?: number
}

export interface OrbitExamChoiceQuestion {
  kind: "choice"
  id: string
  promptAr: string
  choices: { id: string; label: string; correct: boolean; feedback: string }[]
  hintAr: string
}

export interface OrbitExamMultiQuestion {
  kind: "multi"
  id: string
  promptAr: string
  options: { id: string; label: string; correct: boolean }[]
  hintAr: string
  successFeedbackAr: string
}

export interface OrbitExamOrderQuestion {
  kind: "order"
  id: string
  promptAr: string
  tiles: { id: string; text: string }[]
  correctOrder: string[]
  hintAr: string
  successFeedbackAr: string
}

export type OrbitExamQuestion =
  | OrbitExamNumericQuestion
  | OrbitExamChoiceQuestion
  | OrbitExamMultiQuestion
  | OrbitExamOrderQuestion

export interface OrbitExamPlot {
  points: GraphPoint[]
  xMax: number
  yMax: number
  xMajorStep: number
  yMajorStep: number
  xLabel: string
  yLabel: string
  xUnit: string
  yUnit: string
}

export interface OrbitExamSpec {
  slug: string
  href: string
  titleAr: string
  headerLabel: string
  statementBodyAr: string
  /** Optional note for source typos or circular-vs-ellipse pitfalls */
  noteAr?: string
  diagram?: OrbitExamDiagramKind
  plot?: OrbitExamPlot
  questions: OrbitExamQuestion[]
}

// Engine-computed constants for every exercise (one source of truth)
const e01_K = CircularOrbit.keplerConstant(5.97e24, GRAV_G)
const e01_T_h = CircularOrbit.period(5.97e24, 2.66e7, GRAV_G) / 3600

const e03_r = 7.8e11
const e03_v = CircularOrbit.orbitalSpeed(2.0e30, e03_r, GRAV_G)
const e03_T = CircularOrbit.period(2.0e30, e03_r, GRAV_G)

const e08_r = (6.38e3 + 23.6e3) * 1000
const e08_a = CircularOrbit.gravityAccel(5.98e24, e08_r, GRAV_G)
const e08_v = CircularOrbit.orbitalSpeed(5.98e24, e08_r, GRAV_G)
const e08_T_h = CircularOrbit.period(5.98e24, e08_r, GRAV_G) / 3600

const e09_r = CircularOrbit.radiusFromPeriod(5.97e24, 86400, GRAV_G)
const e09_h_km = (e09_r - 6.4e6) / 1000
const e09_v = CircularOrbit.orbitalSpeed(5.97e24, e09_r, GRAV_G)
const e09_F = CircularOrbit.gravityForce(5.97e24, 2000, e09_r, GRAV_G)

const e12_slope = 3.0e-19
const e12_Ms = CircularOrbit.massFromKeplerSlope(e12_slope, GRAV_G)

const e18_rApollo = (1.74e3 + 110) * 1000
const e18_TApollo_h = CircularOrbit.period(7.34e22, e18_rApollo, GRAV_G) / 3600
const e18_rMoon = 3.84e8
const e18_vMoon = CircularOrbit.orbitalSpeed(7.34e22 * 81.3, e18_rMoon, GRAV_G)

const e20_r = CircularOrbit.radiusFromPeriod(6.0e24, 98 * 60, GRAV_G)
const e20_h_km = (e20_r - 6.38e6) / 1000

const e23_r = 9.38e6
const e23_K = CircularOrbit.keplerConstant(6.44e23, GRAV_G)
const e23_T_h = CircularOrbit.period(6.44e23, e23_r, GRAV_G) / 3600

const e28_r = (6380 + 35800) * 1000
const e28_v = CircularOrbit.orbitalSpeed(6.0e24, e28_r, GRAV_G)
const e28_T_h = CircularOrbit.period(6.0e24, e28_r, GRAV_G) / 3600

const e30_r = (6400 + 700) * 1000
const e30_Ts = 86400 / 14.55
const e30_K = CircularOrbit.keplerRatio(e30_Ts, e30_r)
const e30_Mt = CircularOrbit.massFromKeplerSlope(e30_K, GRAV_G)

const e33_r = (6400 + 800) * 1000
const e33_F = CircularOrbit.gravityForce(6.0e24, 130, e33_r, GRAV_G)
const e33_v = CircularOrbit.orbitalSpeed(6.0e24, e33_r, GRAV_G)
const e33_T_h = CircularOrbit.period(6.0e24, e33_r, GRAV_G) / 3600

const e38_r = (6400 + 35800) * 1000
const e38_v = CircularOrbit.orbitalSpeed(6.0e24, e38_r, GRAV_G)

const e43_slope = 3.0e-19
const e43_Ms = CircularOrbit.massFromKeplerSlope(e43_slope, GRAV_G)
const e43_T_earth_d = CircularOrbit.period(e43_Ms, 1.5e11, GRAV_G) / 86400

// E45 Jupiter true period: 11 years 314 days (corrected from typo "314 j 11 h")
const e45_T_jup = (11 * 365.25 + 314) * 86400
const e45_r_jup = CircularOrbit.radiusFromPeriod(1.989e30, e45_T_jup, GRAV_G)

const e50_r = (6371 + 23616) * 1000
const e50_v = CircularOrbit.orbitalSpeed(5.972e24, e50_r, GRAV_G)
const e50_T_h = CircularOrbit.period(5.972e24, e50_r, GRAV_G) / 3600

// E57 exact ellipse vs circular formula pitfall
const e57_rp = (6371 + 200) * 1000
const e57_ra = (6371 + 41991) * 1000
const e57_a = 0.5 * (e57_rp + e57_ra)
const e57_mu = GRAV_G * 5.97e24
const e57_vp_exact_kms = Math.sqrt(e57_mu * (2 / e57_rp - 1 / e57_a)) / 1000
const e57_va_exact_kms = Math.sqrt(e57_mu * (2 / e57_ra - 1 / e57_a)) / 1000
const e57_checkEllipse = EllipticOrbit.fromLaunch(5.97e24, 6.371e6, e57_rp, e57_vp_exact_kms * 1000)

const e60_GM = 4.0e14
const e60_r = 4.24e7
const e60_v = Math.sqrt(e60_GM / e60_r)
const e60_T_h = (2 * Math.PI * e60_r) / e60_v / 3600

export const ORBIT_EXAMS: OrbitExamSpec[] = [
  // Flagship node in /mechanics/ (E09)
  {
    slug: "geostationary-earth-satellite",
    href: "/mechanics/exams/geostationary-earth-satellite/",
    titleAr: "القمر الجيومستقر وقوة الجذب",
    headerLabel: "تمرين تطبيقي · القمر الجيومستقر",
    statementBodyAr:
      "قمر اصطناعي كتلته 2,0×10³ kg يدور في مسار دائري على ارتفاع h من سطح الأرض (R = 6400 km، M = 5,97×10²⁴ kg، T = 24 h، G = 6,67×10⁻¹¹ SI).",
    noteAr:
      "ملاحظة علمية: لا توجد قوة طاردة مركزية في المرجع الجيومركزي الغاليلي؛ الجاذبية هي القوة الوحيدة وتُبقي القمر في حالة سقوط دائم.",
    diagram: {
      type: "circular",
      bodyLabel: "الأرض",
      satLabel: "قمر صناعي",
      altitudeLabel: "r = R + h",
      captionAr: "مدار دائري جيومستقر في مستوى خط الاستواء",
    },
    questions: [
      {
        kind: "numeric",
        id: "h",
        promptAr: "احسب ارتفاع القمر الجيومستقر h عن سطح الأرض.",
        symbolTex: "h",
        expected: Math.round(e09_h_km),
        tolerance: 500,
        unitOptions: ORBIT_LENGTH_UNITS,
        correctUnit: "km",
        hintAr: "احسب نصف القطر r من T²/r³ = 4π²/(GM) ثم اطرح نصف قطر الأرض R = 6400 km.",
        decimals: 0,
      },
      {
        kind: "numeric",
        id: "v",
        promptAr: "احسب السرعة المدارية للقمر الجيومستقر.",
        symbolTex: "v",
        expected: Math.round(e09_v),
        tolerance: 60,
        unitOptions: ORBIT_SPEED_UNITS,
        correctUnit: "m/s",
        hintAr: "استعمل العلاقة v = √(GM/r) أو v = 2πr/T.",
        decimals: 0,
      },
      {
        kind: "numeric",
        id: "F",
        promptAr: "احسب شدّة قوة جذب الأرض لهذا القمر (كتلته 2000 kg).",
        symbolTex: "F",
        expected: Number(e09_F.toFixed(1)),
        tolerance: 8,
        unitOptions: FORCE_UNIT_OPTIONS,
        correctUnit: "N",
        hintAr: "F = G·M·m / r² حيث r = R + h ≈ 4,22×10⁷ m. النتيجة نحو 447 N.",
        decimals: 1,
      },
      {
        kind: "choice",
        id: "why-no-fall",
        promptAr: "لماذا لا يسقط القمر الصناعي على سطح الأرض رغم خضوعه لقوة جذب 447 N؟",
        choices: [
          {
            id: "perm-fall",
            label: "لأنه في سقوط دائم تحت الجاذبية وحدها، وسرعته المماسية تجعل الأرض تنحني تحته",
            correct: true,
            feedback: "صحيح! الجاذبية هي القوة الوحيدة المؤثرة في المرجع الجيومركزي الغاليلي.",
          },
          {
            id: "centrifugal",
            label: "لأن قوة طاردة مركزية تعادل قوة الجذب",
            correct: false,
            feedback: "غير صحيح. لا توجد قوة طاردة مركزية في مرجع غاليلي.",
          },
          {
            id: "no-grav",
            label: "لأن الجاذبية منعدمة في الفضاء",
            correct: false,
            feedback: "قوة الجذب محسوبة للتو وتساوي نحو 447 N!",
          },
        ],
        hintAr: "تذكّر تجربة مدفع نيوتن والمرجع الجيومركزي الغاليلي.",
      },
    ],
  },

  // E01
  {
    slug: "earth-satellite-period-ratio",
    href: "/mechanics/exams/earth-satellite-period-ratio/",
    titleAr: "ثابت كبلر ودور قمر أرضي",
    headerLabel: "تمرين تطبيقي · ثابت كبلر",
    statementBodyAr:
      "قمر اصطناعي يدور حول الأرض في مسار دائري نصف قطره r (M = 5,97×10²⁴ kg، G = 6,67×10⁻¹¹ SI).",
    diagram: {
      type: "circular",
      bodyLabel: "الأرض",
      satLabel: "قمر",
      radiusLabel: "r",
    },
    questions: [
      {
        kind: "order",
        id: "derive-v",
        promptAr: "رتّب خطوات برهان عبارة السرعة المدارية v = √(GM/r):",
        tiles: [
          { id: "t1", text: "نطبّق القانون الثاني لنيوتن في المرجع الجيومركزي" },
          { id: "t2", text: "نسقط على المحور الناظمي: GMm/r² = mv²/r" },
          { id: "t3", text: "نختزل الكتلة m ونعزل السرعة v = √(GM/r)" },
        ],
        correctOrder: ["t1", "t2", "t3"],
        hintAr: "ابدأ باختيار القانون والمرجع، ثم الإسقاط، ثم العزل.",
        successFeedbackAr: "ممتاز! هذا هو البرهان النموذجي للسرعة المدارية.",
      },
      {
        kind: "numeric",
        id: "kepler-k",
        promptAr: "احسب القيمة العددية للنسبة T²/r³ حول الأرض.",
        symbolTex: "T^2/r^3",
        expected: e01_K,
        tolerance: 0.04 * e01_K,
        unitOptions: ORBIT_KEPLER_UNITS,
        correctUnit: "s2/m3",
        hintAr: "T²/r³ = 4π² / (G·M). استعمل زر ×10^ لإدخال القيمة الصغيرة.",
        decimals: 3,
      },
      {
        kind: "numeric",
        id: "period-12h",
        promptAr: "احسب دور قمر اصطناعي نصف قطر مداره r = 2,66×10⁷ m بالساعة.",
        symbolTex: "T",
        expected: Number(e01_T_h.toFixed(1)),
        tolerance: 0.4,
        unitOptions: ORBIT_PERIOD_UNITS,
        correctUnit: "h",
        hintAr: "T = √(K · r³) بالثانية ثم اقسم على 3600.",
        decimals: 1,
      },
    ],
  },

  // E03
  {
    slug: "saturn-orbit-around-sun",
    href: "/mechanics/exams/saturn-orbit-around-sun/",
    titleAr: "حركة كوكب زحل حول الشمس",
    headerLabel: "تمرين تطبيقي · كوكب زحل",
    statementBodyAr:
      "يدور كوكب زحل حول الشمس في مدار دائري نصف قطره r = 7,8×10⁸ km (كتلة الشمس M = 2,0×10³⁰ kg، G = 6,67×10⁻¹¹ SI).",
    diagram: {
      type: "circular",
      bodyLabel: "الشمس",
      satLabel: "زحل",
      radiusLabel: "r = 7,8×10¹¹ m",
      captionAr: "ليس بالمقياس",
    },
    questions: [
      {
        kind: "choice",
        id: "frame",
        promptAr: "ما هو المرجع المناسب لدراسة حركة كوكب زحل حول الشمس؟",
        choices: [
          { id: "helio", label: "المرجع الهيليومركزي (المركزي الشمسي)", correct: true, feedback: "صحيح! مركزه الشمس ومحاوره نحو ثلاثة نجوم ثابتة." },
          { id: "geo", label: "المرجع الجيومركزي (المركزي الأرضي)", correct: false, feedback: "الجيومركزي مخصص للأقمار حول الأرض." },
          { id: "surf", label: "المرجع السطحي الأرضي", correct: false, feedback: "مناسب للحركات القصيرة على سطح الأرض فقط." },
        ],
        hintAr: "اختر المرجع الذي مبدأه في مركز الجسم الجاذب.",
      },
      {
        kind: "numeric",
        id: "v",
        promptAr: "احسب سرعة زحل المدارية حول الشمس.",
        symbolTex: "v",
        expected: Math.round(e03_v),
        tolerance: 300,
        unitOptions: ORBIT_SPEED_UNITS,
        correctUnit: "m/s",
        hintAr: "حوّل نصف القطر إلى المتر: r = 7,8×10¹¹ m ثم طبّق v = √(GM/r).",
        decimals: 0,
      },
      {
        kind: "numeric",
        id: "T",
        promptAr: "احسب دور حركة زحل حول الشمس بالثانية.",
        symbolTex: "T",
        expected: e03_T,
        tolerance: 0.04 * e03_T,
        unitOptions: ORBIT_PERIOD_UNITS,
        correctUnit: "s",
        hintAr: "T = 2πr / v.",
        decimals: 3,
      },
    ],
  },

  // E08 (drop invalid mgh energy question per verification.md)
  {
    slug: "galileo-navigation-satellite",
    href: "/mechanics/exams/galileo-navigation-satellite/",
    titleAr: "قمر الملاحة الأوروبي في مداره",
    headerLabel: "تمرين تطبيقي · قمر الملاحة",
    statementBodyAr:
      "قمر اصطناعي كتلته 700 kg يدور في مسار دائري على ارتفاع h = 23600 km حول الأرض (R = 6380 km، M = 5,98×10²⁴ kg).",
    diagram: {
      type: "circular",
      bodyLabel: "الأرض",
      satLabel: "قمر ملاحة",
      altitudeLabel: "h = 23600 km",
    },
    questions: [
      {
        kind: "numeric",
        id: "a",
        promptAr: "احسب قيمة التسارع الناظمي للقمر على مداره.",
        symbolTex: "a",
        expected: Number(e08_a.toFixed(3)),
        tolerance: 0.02,
        unitOptions: ACCEL_UNIT_OPTIONS,
        correctUnit: "m/s2",
        hintAr: "a = G·M / (R + h)².",
        decimals: 3,
      },
      {
        kind: "numeric",
        id: "v",
        promptAr: "احسب سرعة القمر على مداره.",
        symbolTex: "v",
        expected: Math.round(e08_v),
        tolerance: 60,
        unitOptions: ORBIT_SPEED_UNITS,
        correctUnit: "m/s",
        hintAr: "v = √(GM/r) = √(a·r).",
        decimals: 0,
      },
      {
        kind: "numeric",
        id: "T",
        promptAr: "احسب دور القمر T بالساعة.",
        symbolTex: "T",
        expected: Number(e08_T_h.toFixed(2)),
        tolerance: 0.3,
        unitOptions: ORBIT_PERIOD_UNITS,
        correctUnit: "h",
        hintAr: "T = 2πr / v ثم اقسم على 3600.",
        decimals: 2,
      },
    ],
  },

  // E12 (GraphReader T² = f(r³))
  {
    slug: "solar-system-kepler-plot",
    href: "/mechanics/exams/solar-system-kepler-plot/",
    titleAr: "كتلة الشمس من بيان كبلر",
    headerLabel: "تمرين تطبيقي · بيان كبلر",
    statementBodyAr:
      "يمثّل البيان تغيّرات مربع الدور T² (بوحدة 10¹⁷ s²) بدلالة مكعب نصف القطر r³ (بوحدة 10³⁵ m³) لكواكب النظام الشمسي.",
    plot: {
      points: [
        { x: 0, y: 0 },
        { x: 1.0, y: 0.3 },
        { x: 2.0, y: 0.6 },
        { x: 3.0, y: 0.9 },
        { x: 4.0, y: 1.2 },
        { x: 4.5, y: 1.35 },
      ],
      xMax: 4.5,
      yMax: 1.5,
      xMajorStep: 1,
      yMajorStep: 0.3,
      xLabel: "r³",
      yLabel: "T²",
      xUnit: "10³⁵ m³",
      yUnit: "10¹⁷ s²",
    },
    questions: [
      {
        kind: "numeric",
        id: "slope",
        promptAr: "احسب ميل المستقيم T² = f(r³) بالوحدة الدولية (مع قوى العشرة).",
        symbolTex: "T^2/r^3",
        expected: e12_slope,
        tolerance: 0.08 * e12_slope,
        unitOptions: ORBIT_KEPLER_UNITS,
        correctUnit: "s2/m3",
        hintAr: "الميل = (1,2×10¹⁷) / (4,0×10³⁵) = 3,0×10⁻¹⁹ s²/m³.",
        decimals: 3,
      },
      {
        kind: "numeric",
        id: "Ms",
        promptAr: "استنتج كتلة الشمس M انطلاقاً من الميل.",
        symbolTex: "M_S",
        expected: e12_Ms,
        tolerance: 0.05 * e12_Ms,
        unitOptions: ORBIT_MASS_UNITS,
        correctUnit: "kg",
        hintAr: "M = 4π² / (G × الميل).",
        decimals: 3,
      },
    ],
  },

  // E18
  {
    slug: "moon-and-apollo-orbit",
    href: "/mechanics/exams/moon-and-apollo-orbit/",
    titleAr: "حركة القمر ومركبة أبولو",
    headerLabel: "تمرين تطبيقي · القمر وأبولو",
    statementBodyAr:
      "يدور القمر حول الأرض على بعد r = 3,84×10⁵ km. حلّقت مركبة أبولو حول القمر على ارتفاع 110 km (R_L = 1740 km، M_L = 7,34×10²² kg، M_T/M_L = 81,3).",
    diagram: {
      type: "circular",
      bodyLabel: "القمر",
      satLabel: "أبولو",
      altitudeLabel: "h = 110 km",
    },
    questions: [
      {
        kind: "choice",
        id: "frame",
        promptAr: "ما هو المرجع المناسب لدراسة حركة القمر حول الأرض؟",
        choices: [
          { id: "geo", label: "المرجع الجيومركزي", correct: true, feedback: "صحيح! القمر يدور حول الأرض." },
          { id: "helio", label: "المرجع الهيليومركزي", correct: false, feedback: "الهيليومركزي للكواكب حول الشمس." },
          { id: "seleno", label: "المرجع القمري", correct: false, feedback: "ندرس القمر بالنسبة للأرض." },
        ],
        hintAr: "مبدأ المرجع هو مركز الجسم المركزي.",
      },
      {
        kind: "numeric",
        id: "v-moon",
        promptAr: "احسب سرعة القمر المدارية حول الأرض.",
        symbolTex: "v",
        expected: Math.round(e18_vMoon),
        tolerance: 40,
        unitOptions: ORBIT_SPEED_UNITS,
        correctUnit: "m/s",
        hintAr: "M_T = 81,3 × M_L ثم v = √(G·M_T / r).",
        decimals: 0,
      },
      {
        kind: "numeric",
        id: "T-apollo",
        promptAr: "احسب دور مركبة أبولو حول القمر بالساعة.",
        symbolTex: "T_A",
        expected: Number(e18_TApollo_h.toFixed(2)),
        tolerance: 0.15,
        unitOptions: ORBIT_PERIOD_UNITS,
        correctUnit: "h",
        hintAr: "r_A = R_L + 110 km ثم T_A = 2π√(r_A³/(G·M_L)).",
        decimals: 2,
      },
    ],
  },

  // E20
  {
    slug: "alsat-1-altitude",
    href: "/mechanics/exams/alsat-1-altitude/",
    titleAr: "تحديد ارتفاع القمر ألسات 1",
    headerLabel: "تمرين تطبيقي · ألسات 1",
    statementBodyAr:
      "القمر الجزائري ألسات 1 كتلته 90 kg ودوره T = 98 min حول الأرض (R = 6380 km، M = 6,0×10²⁴ kg، G = 6,67×10⁻¹¹ SI).",
    diagram: {
      type: "circular",
      bodyLabel: "الأرض",
      satLabel: "ألسات 1",
      altitudeLabel: "T = 98 min",
    },
    questions: [
      {
        kind: "order",
        id: "derive-T",
        promptAr: "رتّب خطوات إيجاد عبارة الدور المداري T:",
        tiles: [
          { id: "t1", text: "نكتب T = 2πr / v" },
          { id: "t2", text: "نعوّض v = √(GM/r)" },
          { id: "t3", text: "نحصل على T = 2π√(r³ / GM)" },
        ],
        correctOrder: ["t1", "t2", "t3"],
        hintAr: "ابدأ بعلاقة الدور مع السرعة ثم عوض السرعة.",
        successFeedbackAr: "ممتاز! الآن يمكنك عزل r وحساب الارتفاع.",
      },
      {
        kind: "numeric",
        id: "h",
        promptAr: "احسب ارتفاع القمر ألسات 1 عن سطح الأرض بالكيلومتر.",
        symbolTex: "h",
        expected: Math.round(e20_h_km),
        tolerance: 40,
        unitOptions: ORBIT_LENGTH_UNITS,
        correctUnit: "km",
        hintAr: "حوّل 98 min إلى ثوانٍ (5880 s) ثم r = ∛(GM T² / 4π²) واطرح R.",
        decimals: 0,
      },
    ],
  },

  // E23
  {
    slug: "mars-phobos-moon",
    href: "/mechanics/exams/mars-phobos-moon/",
    titleAr: "القمر فوبوس حول المريخ",
    headerLabel: "تمرين تطبيقي · المريخ وفوبوس",
    statementBodyAr:
      "يدور القمر فوبوس حول المريخ على بعد r = 9,38×10³ km من مركزه (كتلة المريخ 6,44×10²³ kg، G = 6,67×10⁻¹¹ SI).",
    diagram: {
      type: "multi-moon",
      bodyLabel: "المريخ",
      moons: ["فوبوس"],
      captionAr: "ليس بالمقياس",
    },
    questions: [
      {
        kind: "numeric",
        id: "kepler-mars",
        promptAr: "احسب قيمة ثابت كبلر T²/r³ حول المريخ.",
        symbolTex: "T^2/r^3",
        expected: e23_K,
        tolerance: 0.04 * e23_K,
        unitOptions: ORBIT_KEPLER_UNITS,
        correctUnit: "s2/m3",
        hintAr: "T²/r³ = 4π² / (G·M_M).",
        decimals: 3,
      },
      {
        kind: "numeric",
        id: "T-phobos",
        promptAr: "استنتج دور القمر فوبوس حول المريخ بالساعة.",
        symbolTex: "T_p",
        expected: Number(e23_T_h.toFixed(2)),
        tolerance: 0.25,
        unitOptions: ORBIT_PERIOD_UNITS,
        correctUnit: "h",
        hintAr: "T_p = √(K · r³) ثم اقسم على 3600.",
        decimals: 2,
      },
    ],
  },

  // E28 (all 3 geostationary conditions mandatory)
  {
    slug: "three-geostationary-conditions",
    href: "/mechanics/exams/three-geostationary-conditions/",
    titleAr: "التحقق من شروط القمر الجيومستقر",
    headerLabel: "تمرين تطبيقي · شروط الجيومستقر",
    statementBodyAr:
      "قمر اصطناعي يدور حول الأرض في جهة دورانها على ارتفاع h = 35800 km (R = 6380 km، M = 6,0×10²⁴ kg).",
    diagram: {
      type: "circular",
      bodyLabel: "الأرض",
      satLabel: "قمر",
      altitudeLabel: "h = 35800 km",
    },
    questions: [
      {
        kind: "numeric",
        id: "v",
        promptAr: "احسب سرعة القمر المدارية.",
        symbolTex: "v",
        expected: Math.round(e28_v),
        tolerance: 60,
        unitOptions: ORBIT_SPEED_UNITS,
        correctUnit: "m/s",
        hintAr: "v = √(GM/(R+h)).",
        decimals: 0,
      },
      {
        kind: "numeric",
        id: "T",
        promptAr: "احسب دوره المداري بالساعة.",
        symbolTex: "T",
        expected: Number(e28_T_h.toFixed(2)),
        tolerance: 0.35,
        unitOptions: ORBIT_PERIOD_UNITS,
        correctUnit: "h",
        hintAr: "T = 2πr / v ثم اقسم على 3600.",
        decimals: 2,
      },
      {
        kind: "multi",
        id: "geo-conds",
        promptAr: "اختر جميع الشروط الثلاثة اللازمة ليكون القمر جيومستقراً:",
        options: [
          { id: "equator", label: "يدور في مستوى خط الاستواء", correct: true },
          { id: "same-sense", label: "يدور في نفس جهة دوران الأرض حول نفسها", correct: true },
          { id: "same-period", label: "دوره يساوي دور دوران الأرض (≈ 24 h)", correct: true },
          { id: "big-mass", label: "كتلته أكبر من 1000 kg", correct: false },
        ],
        hintAr: "لا يكفي الدور والجهة وحدهما؛ تذكّر مستوى المدار!",
        successFeedbackAr: "أحسنت! يجب تحقق الشروط الثلاثة مجتمعة.",
      },
    ],
  },

  // E30
  {
    slug: "earth-mass-from-revolutions",
    href: "/mechanics/exams/earth-mass-from-revolutions/",
    titleAr: "كتلة الأرض من عدد الدورات",
    headerLabel: "تمرين تطبيقي · كتلة الأرض",
    statementBodyAr:
      "قمر اصطناعي يدور حول الأرض على ارتفاع h = 700 km (R = 6400 km) وينجز 14,55 دورة في اليوم الواحد (86400 s).",
    plot: {
      points: [
        { x: 0, y: 0 },
        { x: 2, y: 1.97 },
        { x: 3.58, y: 3.53 },
        { x: 5, y: 4.93 },
      ],
      xMax: 5,
      yMax: 5,
      xMajorStep: 1,
      yMajorStep: 1,
      xLabel: "r³",
      yLabel: "T²",
      xUnit: "10²⁰ m³",
      yUnit: "10⁷ s²",
    },
    questions: [
      {
        kind: "numeric",
        id: "K",
        promptAr: "احسب قيمة النسبة T²/r³ بالوحدة الدولية.",
        symbolTex: "T^2/r^3",
        expected: e30_K,
        tolerance: 0.04 * e30_K,
        unitOptions: ORBIT_KEPLER_UNITS,
        correctUnit: "s2/m3",
        hintAr: "T = 86400 / 14,55 ≈ 5938 s و r = 7,1×10⁶ m.",
        decimals: 3,
      },
      {
        kind: "numeric",
        id: "Mt",
        promptAr: "استنتج كتلة الأرض M_T بالكيلوغرام.",
        symbolTex: "M_T",
        expected: e30_Mt,
        tolerance: 0.04 * e30_Mt,
        unitOptions: ORBIT_MASS_UNITS,
        correctUnit: "kg",
        hintAr: "M_T = 4π² / (G · K).",
        decimals: 3,
      },
    ],
  },

  // E33
  {
    slug: "alsat-2-low-earth-orbit",
    href: "/mechanics/exams/alsat-2-low-earth-orbit/",
    titleAr: "دراسة القمر ألسات 2",
    headerLabel: "تمرين تطبيقي · ألسات 2",
    statementBodyAr:
      "القمر الجزائري ألسات 2 كتلته 130 kg، ننمذج مداره بدائري متوسط على ارتفاع h = 800 km (R = 6400 km، M = 6,0×10²⁴ kg).",
    diagram: {
      type: "circular",
      bodyLabel: "الأرض",
      satLabel: "ألسات 2",
      altitudeLabel: "h = 800 km",
    },
    questions: [
      {
        kind: "numeric",
        id: "F",
        promptAr: "احسب شدّة قوة جذب الأرض للقمر ألسات 2.",
        symbolTex: "F",
        expected: Math.round(e33_F),
        tolerance: 25,
        unitOptions: FORCE_UNIT_OPTIONS,
        correctUnit: "N",
        hintAr: "F = G·M·m / r² حيث r = 7,2×10⁶ m.",
        decimals: 0,
      },
      {
        kind: "numeric",
        id: "v",
        promptAr: "احسب السرعة المدارية للقمر ألسات 2.",
        symbolTex: "v",
        expected: Math.round(e33_v),
        tolerance: 100,
        unitOptions: ORBIT_SPEED_UNITS,
        correctUnit: "m/s",
        hintAr: "v = √(GM/r).",
        decimals: 0,
      },
      {
        kind: "numeric",
        id: "T",
        promptAr: "احسب دوره المداري بالساعة.",
        symbolTex: "T",
        expected: Number(e33_T_h.toFixed(2)),
        tolerance: 0.1,
        unitOptions: ORBIT_PERIOD_UNITS,
        correctUnit: "h",
        hintAr: "T = 2πr / v ثم اقسم على 3600.",
        decimals: 2,
      },
    ],
  },

  // E38
  {
    slug: "geocentric-frame-and-force",
    href: "/mechanics/exams/geocentric-frame-and-force/",
    titleAr: "المرجع الجيومركزي وعبارة القوة",
    headerLabel: "تمرين تطبيقي · المرجع والقوة",
    statementBodyAr:
      "قمر اصطناعي كتلته m يدور في مدار دائري على ارتفاع h = 35800 km حول الأرض (R = 6400 km، M = 6,0×10²⁴ kg).",
    diagram: {
      type: "circular",
      bodyLabel: "الأرض",
      satLabel: "قمر",
      radiusLabel: "r = R + h",
    },
    questions: [
      {
        kind: "choice",
        id: "frame-def",
        promptAr: "ما هو التعريف الدقيق للمرجع الجيومركزي؟",
        choices: [
          {
            id: "correct",
            label: "مرجع مبدأه مركز الأرض ومحاوره موجّهة نحو ثلاثة نجوم بعيدة ثابتة",
            correct: true,
            feedback: "صحيح! هذا التعريف الكامل.",
          },
          {
            id: "surface",
            label: "مرجع مرتبط بسطح الأرض ويدور معها",
            correct: false,
            feedback: "هذا المرجع السطحي الأرضي وليس الجيومركزي.",
          },
          {
            id: "sun",
            label: "مرجع مبدأه مركز الشمس",
            correct: false,
            feedback: "هذا المرجع الهيليومركزي.",
          },
        ],
        hintAr: "اذكر المبدأ + توجيه المحاور الثلاثة.",
      },
      {
        kind: "numeric",
        id: "v",
        promptAr: "احسب السرعة المدارية للقمر على هذا الارتفاع.",
        symbolTex: "v",
        expected: Math.round(e38_v),
        tolerance: 60,
        unitOptions: ORBIT_SPEED_UNITS,
        correctUnit: "m/s",
        hintAr: "v = √(GM/(R+h)).",
        decimals: 0,
      },
    ],
  },

  // E43
  {
    slug: "planets-kepler-slope",
    href: "/mechanics/exams/planets-kepler-slope/",
    titleAr: "استنتاج كتلة الشمس ودور الأرض",
    headerLabel: "تمرين تطبيقي · بيان الكواكب",
    statementBodyAr:
      "يمثّل البيان تغيّرات T² (بوحدة 10¹⁷ s²) بدلالة r³ (بوحدة 10³⁵ m³) للأرض والمريخ وزحل.",
    plot: {
      points: [
        { x: 0, y: 0 },
        { x: 1.5, y: 0.45 },
        { x: 3.0, y: 0.9 },
        { x: 4.5, y: 1.35 },
      ],
      xMax: 5,
      yMax: 1.6,
      xMajorStep: 1,
      yMajorStep: 0.4,
      xLabel: "r³",
      yLabel: "T²",
      xUnit: "10³⁵ m³",
      yUnit: "10¹⁷ s²",
    },
    questions: [
      {
        kind: "numeric",
        id: "Ms",
        promptAr: "باستعمال الميل 3,0×10⁻¹⁹ s²/m³، استنتج كتلة الشمس.",
        symbolTex: "M_S",
        expected: e43_Ms,
        tolerance: 0.05 * e43_Ms,
        unitOptions: ORBIT_MASS_UNITS,
        correctUnit: "kg",
        hintAr: "M_S = 4π² / (G × 3,0×10⁻¹⁹).",
        decimals: 3,
      },
      {
        kind: "numeric",
        id: "T-earth",
        promptAr: "احسب دور الأرض حول الشمس بالأيام علماً أن r = 1,5×10¹¹ m.",
        symbolTex: "T",
        expected: Math.round(e43_T_earth_d),
        tolerance: 10,
        unitOptions: [
          { id: "d", tex: "\\mathrm{j}", labelAr: "يوم" },
          { id: "h", tex: "\\mathrm{h}", labelAr: "ساعة" },
          { id: "s", tex: "\\mathrm{s}", labelAr: "ثانية" },
          { id: "m", tex: "\\mathrm{m}", labelAr: "متر" },
        ],
        correctUnit: "d",
        hintAr: "T = 2π√(r³/(GM_S)) بالثانية ثم اقسم على 86400.",
        decimals: 0,
      },
    ],
  },

  // E45 (Jupiter misprinted period corrected per verification.md)
  {
    slug: "jupiter-orbit-typo-check",
    href: "/mechanics/exams/jupiter-orbit-typo-check/",
    titleAr: "كواكب الشمس وبعد المشتري",
    headerLabel: "تمرين تطبيقي · كواكب الشمس",
    statementBodyAr:
      "ندرس حركة الكواكب حول الشمس (M_S ≈ 1,99×10³⁰ kg، G = 6,67×10⁻¹¹ SI) باعتماد مدارات دائرية.",
    noteAr:
      "تصحيح خطأ مطبعي في النص الأصلي: طُبع دور المشتري «314 يوماً و11 ساعة» وهذا يضعه خطأً داخل مدار الأرض! القيمة الصحيحة هي 11 سنة و314 يوماً.",
    diagram: {
      type: "multi-moon",
      bodyLabel: "الشمس",
      moons: ["الزهرة", "الأرض", "المشتري"],
      captionAr: "ليس بالمقياس",
    },
    questions: [
      {
        kind: "choice",
        id: "kepler-1",
        promptAr: "ما نص قانون كبلر الأول؟",
        choices: [
          {
            id: "ellipse",
            label: "تدور الكواكب في مدارات إهليلجية تقع الشمس في إحدى بؤرتيها",
            correct: true,
            feedback: "صحيح! البؤرة وليست المركز.",
          },
          {
            id: "circle",
            label: "تدور الكواكب في مدارات دائرية تامة حول مركز الشمس فقط",
            correct: false,
            feedback: "المدارات الحقيقية إهليلجية.",
          },
        ],
        hintAr: "تذكّر موقع الشمس داخل الإهليلج.",
      },
      {
        kind: "numeric",
        id: "r-jupiter",
        promptAr: "باستعمال الدور الصحيح للمشتري (11 سنة و314 يوماً)، احسب نصف قطر مداره.",
        symbolTex: "r",
        expected: e45_r_jup,
        tolerance: 0.04 * e45_r_jup,
        unitOptions: ORBIT_LENGTH_UNITS,
        correctUnit: "m",
        hintAr: "T ≈ 3,74×10⁸ s ثم r = ∛(G·M_S·T² / 4π²) ≈ 7,78×10¹¹ m.",
        decimals: 3,
      },
    ],
  },

  // E50
  {
    slug: "galileo-orbit-speed-period",
    href: "/mechanics/exams/galileo-orbit-speed-period/",
    titleAr: "السرعة والدور لنظام غاليليو",
    headerLabel: "تمرين تطبيقي · نظام غاليليو",
    statementBodyAr:
      "يتكون نظام غاليليو من 30 قمراً تدور على ارتفاع h = 23616 km حول الأرض (R = 6371 km، M = 5,972×10²⁴ kg).",
    diagram: {
      type: "circular",
      bodyLabel: "الأرض",
      satLabel: "غاليليو",
      altitudeLabel: "h = 23616 km",
    },
    questions: [
      {
        kind: "numeric",
        id: "v",
        promptAr: "احسب السرعة المدارية لأحد أقمار غاليليو.",
        symbolTex: "v",
        expected: Math.round(e50_v),
        tolerance: 60,
        unitOptions: ORBIT_SPEED_UNITS,
        correctUnit: "m/s",
        hintAr: "v = √(GM/(R+h)).",
        decimals: 0,
      },
      {
        kind: "numeric",
        id: "T",
        promptAr: "احسب دور حركة القمر بالساعة.",
        symbolTex: "T",
        expected: Number(e50_T_h.toFixed(2)),
        tolerance: 0.3,
        unitOptions: ORBIT_PERIOD_UNITS,
        correctUnit: "h",
        hintAr: "T = 2πr / v ثم اقسم على 3600.",
        decimals: 2,
      },
      {
        kind: "choice",
        id: "is-geo",
        promptAr: "هل يمكن اعتبار هذا القمر جيومستقراً؟",
        choices: [
          {
            id: "no",
            label: "لا، لأن دوره 14,36 h لا يساوي دور دوران الأرض (≈ 24 h)",
            correct: true,
            feedback: "صحيح! يجب أن يطابق الدور دور دوران الأرض.",
          },
          {
            id: "yes",
            label: "نعم، لأن مداره دائري",
            correct: false,
            feedback: "المدار الدائري وحده لا يكفي.",
          },
        ],
        hintAr: "قارن الدور المحسوب مع 24 ساعة.",
      },
    ],
  },

  // E57 (ellipse vs circular formula pitfall per verification.md)
  {
    slug: "alcomsat-ellipse-vs-circle",
    href: "/mechanics/exams/alcomsat-ellipse-vs-circle/",
    titleAr: "المدار الإهليلجي لألكوم سات 1",
    headerLabel: "تمرين تطبيقي · الحضيض والأوج",
    statementBodyAr:
      "اتخذ القمر ألكوم سات 1 مداراً إهليلجياً انتقالياً بحضيض h_p = 200 km وأوج h_a = 41991 km (R = 6371 km، M = 5,97×10²⁴ kg).",
    noteAr:
      "تنبيه مهم: استعمال قانون المدار الدائري v = √(GM/r) يعطي 7,77 و 2,87 km/s وهذا ينقض قانون المساحات r_p·v_p = r_a·v_a! القيمتان الدقيقتان للإهليلج هما 10,30 و 1,41 km/s.",
    diagram: {
      type: "ellipse",
      bodyLabel: "الأرض",
      rpLabel: "hₚ = 200 km",
      raLabel: "hₐ = 41991 km",
      captionAr: "مدار إهليلجي انتقالي",
    },
    questions: [
      {
        kind: "choice",
        id: "compare-speeds",
        promptAr: "في أي موضع تكون سرعة القمر أكبر؟",
        choices: [
          {
            id: "peri",
            label: "عند الحضيض (الأقرب للأرض)",
            correct: true,
            feedback: "صحيح! وفق قانون كبلر الثاني r_p·v_p = r_a·v_a.",
          },
          {
            id: "apo",
            label: "عند الأوج (الأبعد عن الأرض)",
            correct: false,
            feedback: "عند الأوج تكون السرعة أصغر ما يمكن.",
          },
          {
            id: "equal",
            label: "متساوية في الموضعين",
            correct: false,
            feedback: "هذا لا يصح إلا في المدار الدائري.",
          },
        ],
        hintAr: "طبّق قانون المساحات لكبلر.",
      },
      {
        kind: "numeric",
        id: "vp-exact",
        promptAr: "احسب السرعة الدقيقة عند الحضيض بـ km/s (المعادلة الإهليلجية).",
        symbolTex: "v_p",
        expected: Number(e57_vp_exact_kms.toFixed(2)),
        tolerance: 0.25,
        unitOptions: ORBIT_SPEED_UNITS,
        correctUnit: "km/s",
        hintAr: "a = (r_p + r_a)/2 ثم v_p = √(GM·(2/r_p − 1/a)) ≈ 10,30 km/s.",
        decimals: 2,
      },
      {
        kind: "numeric",
        id: "va-exact",
        promptAr: "احسب السرعة الدقيقة عند الأوج بـ km/s.",
        symbolTex: "v_a",
        expected: Number(e57_va_exact_kms.toFixed(2)),
        tolerance: 0.1,
        unitOptions: ORBIT_SPEED_UNITS,
        correctUnit: "km/s",
        hintAr: "من قانون المساحات v_a = v_p · r_p / r_a ≈ 1,41 km/s (e = " + e57_checkEllipse.e.toFixed(2) + ").",
        decimals: 2,
      },
    ],
  },

  // E60 (v² = f(1/r) plot)
  {
    slug: "alcomsat-v2-inverse-r",
    href: "/mechanics/exams/alcomsat-v2-inverse-r/",
    titleAr: "استغلال بيان v² بدلالة 1/r",
    headerLabel: "تمرين تطبيقي · بيان السرعة",
    statementBodyAr:
      "يمثّل البيان تغيّرات مربع السرعة المدارية v² (بوحدة 10⁶ m²/s²) بدلالة مقلوب نصف القطر 1/r (بوحدة 10⁻⁸ m⁻¹).",
    plot: {
      points: [
        { x: 0, y: 0 },
        { x: 1.2, y: 4.8 },
        { x: 2.4, y: 9.6 },
        { x: 3.6, y: 14.4 },
      ],
      xMax: 4,
      yMax: 16,
      xMajorStep: 1,
      yMajorStep: 4,
      xLabel: "1/r",
      yLabel: "v²",
      xUnit: "10⁻⁸ m⁻¹",
      yUnit: "10⁶ m²/s²",
    },
    questions: [
      {
        kind: "numeric",
        id: "GM",
        promptAr: "احسب ميل المستقيم v² = f(1/r) الذي يمثّل الجداء GM.",
        symbolTex: "GM",
        expected: e60_GM,
        tolerance: 0.05 * e60_GM,
        unitOptions: ORBIT_MASS_UNITS,
        correctUnit: "m3/s2",
        hintAr: "الميل = (9,6×10⁶) / (2,4×10⁻⁸) = 4,0×10¹⁴ m³/s².",
        decimals: 3,
      },
      {
        kind: "numeric",
        id: "T-alcom",
        promptAr: "يدور القمر على r = 42400 km. احسب دوره المداري بالساعة.",
        symbolTex: "T",
        expected: Number(e60_T_h.toFixed(2)),
        tolerance: 0.35,
        unitOptions: ORBIT_PERIOD_UNITS,
        correctUnit: "h",
        hintAr: "احسب v = √(GM/r) ثم T = 2πr / v.",
        decimals: 2,
      },
    ],
  },
]

export function getOrbitExamBySlug(slug: string): OrbitExamSpec | undefined {
  return ORBIT_EXAMS.find((e) => e.slug === slug)
}
