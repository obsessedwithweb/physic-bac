import type { GraphPoint } from "@/components/inputs/GraphReader"
import {
  ACCEL_UNIT_OPTIONS,
  FORCE_UNIT_OPTIONS,
  type UnitOption,
} from "@/components/inputs/keypad-config"

export interface PlaneExamQuestion {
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

export interface PlaneExamSpec {
  slug: string
  href: string
  titleAr: string
  headerLabel: string
  statementBodyAr: string
  xLabel: string
  yLabel: string
  xUnit: string
  yUnit: string
  xMax: number
  yMax: number
  xMajorStep: number
  yMajorStep: number
  curve: GraphPoint[]
  questions: PlaneExamQuestion[]
}

const SPEED_UNITS: UnitOption[] = [
  { id: "m/s", tex: "\\mathrm{m/s}", labelAr: "م/ث" },
  { id: "m/s2", tex: "\\mathrm{m/s^2}", labelAr: "م/ث²" },
  { id: "m", tex: "\\mathrm{m}", labelAr: "متر" },
  { id: "s", tex: "\\mathrm{s}", labelAr: "ثانية" },
]

const DIST_UNITS: UnitOption[] = [
  { id: "m", tex: "\\mathrm{m}", labelAr: "متر" },
  { id: "s", tex: "\\mathrm{s}", labelAr: "ثانية" },
  { id: "m/s", tex: "\\mathrm{m/s}", labelAr: "م/ث" },
  { id: "N", tex: "\\mathrm{N}", labelAr: "نيوتن" },
]

const TIME_UNITS: UnitOption[] = [
  { id: "s", tex: "\\mathrm{s}", labelAr: "ثانية" },
  { id: "m", tex: "\\mathrm{m}", labelAr: "متر" },
  { id: "m/s", tex: "\\mathrm{m/s}", labelAr: "م/ث" },
  { id: "m/s2", tex: "\\mathrm{m/s^2}", labelAr: "م/ث²" },
]

const ANGLE_UNITS: UnitOption[] = [
  { id: "deg", tex: "^\\circ", labelAr: "درجة" },
  { id: "m/s", tex: "\\mathrm{m/s}", labelAr: "م/ث" },
  { id: "N", tex: "\\mathrm{N}", labelAr: "نيوتن" },
  { id: "s", tex: "\\mathrm{s}", labelAr: "ثانية" },
]

export const PLANE_EXAMS: PlaneExamSpec[] = [
  {
    slug: "braking-car",
    href: "/mechanics/exams/braking-car/",
    titleAr: "كبح السيارة ومسافة التوقف",
    headerLabel: "تمرين تطبيقي · كبح السيارة",
    statementBodyAr:
      "سيارة كتلتها 900 kg تكبح على طريق أفقي بقوة ثابتة F. البيان يمثّل v² بدلالة مسافة الكبح d.",
    xLabel: "d",
    yLabel: "v²",
    xUnit: "m",
    yUnit: "m²/s²",
    xMax: 70,
    yMax: 1000,
    xMajorStep: 10,
    yMajorStep: 200,
    curve: [
      { x: 0, y: 0 },
      { x: 14, y: 193 },
      { x: 35, y: 494 },
      { x: 45, y: 625 },
      { x: 55, y: 772 },
      { x: 67, y: 933 },
    ],
    questions: [
      {
        id: "slope",
        promptAr: "احسب ميل المستقيم v² = f(d).",
        symbolTex: "k",
        expected: 14,
        tolerance: 0.8,
        unitOptions: ACCEL_UNIT_OPTIONS,
        correctUnit: "m/s2",
        hintAr: "اقسم فرق التراتيب (v²) على فرق الفواصل (d).",
        decimals: 2,
      },
      {
        id: "F",
        promptAr: "استنتج شدّة قوة الكبح علماً أن m = 900 kg.",
        symbolTex: "F",
        expected: 6300,
        tolerance: 350,
        unitOptions: FORCE_UNIT_OPTIONS,
        correctUnit: "N",
        hintAr: "من مبدأ انحفاظ الطاقة: v² = (2F/m)·d إذن F = m × الميل / 2.",
        decimals: 0,
      },
      {
        id: "a",
        promptAr: "احسب طويلة التسارع أثناء الكبح.",
        symbolTex: "a",
        expected: 7.0,
        tolerance: 0.5,
        unitOptions: ACCEL_UNIT_OPTIONS,
        correctUnit: "m/s2",
        hintAr: "a = F / m = الميل / 2.",
        decimals: 2,
      },
    ],
  },
  {
    slug: "pushed-crate",
    href: "/mechanics/exams/pushed-crate/",
    titleAr: "دفع الصندوق على سطح أفقي",
    headerLabel: "تمرين تطبيقي · دفع الصندوق",
    statementBodyAr:
      "صندوق كتلته 20 kg يتحرك بسرعة ابتدائية 5,0 m/s على سطح أفقي خشن حتى يتوقف.",
    xLabel: "t",
    yLabel: "v",
    xUnit: "s",
    yUnit: "m/s",
    xMax: 2.5,
    yMax: 6,
    xMajorStep: 0.5,
    yMajorStep: 1,
    curve: [
      { x: 0, y: 5.0 },
      { x: 1.0, y: 2.8 },
      { x: 2.27, y: 0 },
    ],
    questions: [
      {
        id: "tstop",
        promptAr: "اقرأ من البيان لحظة توقّف الصندوق.",
        symbolTex: "t_s",
        expected: 2.27,
        tolerance: 0.15,
        unitOptions: TIME_UNITS,
        correctUnit: "s",
        hintAr: "ابحث عن تقاطع المستقيم مع محور الزمن (v = 0).",
        decimals: 2,
      },
      {
        id: "d",
        promptAr: "احسب المسافة المقطوعة حتى التوقف (مساحة المثلث).",
        symbolTex: "d",
        expected: 5.68,
        tolerance: 0.35,
        unitOptions: DIST_UNITS,
        correctUnit: "m",
        hintAr: "d = ½ × v0 × t_s.",
        decimals: 2,
      },
      {
        id: "f",
        promptAr: "احسب شدّة قوة الاحتكاك علماً أن m = 20 kg.",
        symbolTex: "f",
        expected: 44,
        tolerance: 3,
        unitOptions: FORCE_UNIT_OPTIONS,
        correctUnit: "N",
        hintAr: "احسب التسارع |a| = v0 / t_s ثم f = m·|a|.",
        decimals: 1,
      },
    ],
  },
  {
    slug: "up-the-incline",
    href: "/mechanics/exams/up-the-incline/",
    titleAr: "قذف جسم صعوداً على المائل",
    headerLabel: "تمرين تطبيقي · قذف على المائل",
    statementBodyAr:
      "جسم كتلته 1 kg يُقذف صعوداً على مستوٍ مائل أملس بسرعة ابتدائية 3,5 m/s ثم يعود (g = 9,8 m/s²).",
    xLabel: "t",
    yLabel: "v",
    xUnit: "s",
    yUnit: "m/s",
    xMax: 2,
    yMax: 4,
    xMajorStep: 0.5,
    yMajorStep: 1,
    curve: [
      { x: 0, y: 3.5 },
      { x: 1.0, y: 0 },
    ],
    questions: [
      {
        id: "a_smooth",
        promptAr: "احسب طويلة التسارع على المستوي الأملس من البيان.",
        symbolTex: "|a|",
        expected: 3.5,
        tolerance: 0.2,
        unitOptions: ACCEL_UNIT_OPTIONS,
        correctUnit: "m/s2",
        hintAr: "|a| = v0 / t_1 = 3,5 / 1,0.",
        decimals: 2,
      },
      {
        id: "alpha",
        promptAr: "استنتج زاوية ميل المستوي α بالدرجات.",
        symbolTex: "\\alpha",
        expected: 20.9,
        tolerance: 1.2,
        unitOptions: ANGLE_UNITS,
        correctUnit: "deg",
        hintAr: "sin α = |a| / g = 3,5 / 9,8.",
        decimals: 1,
      },
      {
        id: "a_rough",
        promptAr: "احسب التسارع أثناء الصعود بوجود احتكاك f = 1,8 N.",
        symbolTex: "a",
        expected: -5.3,
        tolerance: 0.3,
        unitOptions: ACCEL_UNIT_OPTIONS,
        correctUnit: "m/s2",
        hintAr:
          "أثناء الصعود يعاكس الثقل والاحتكاك الحركة: a = −(g sin α + f/m).",
        decimals: 2,
      },
    ],
  },
  {
    slug: "pulled-box",
    href: "/mechanics/exams/pulled-box/",
    titleAr: "سحب الصندوق بقوة مائلة",
    headerLabel: "تمرين تطبيقي · قوة جرّ مائلة",
    statementBodyAr:
      "صندوق كتلته 10 kg يُجرّ بقوة F مائلة بزاوية α = 30° على سطح أفقي أملس AB بتسارع 0,5 m/s² ثم خشن BC بسرعة ثابتة.",
    xLabel: "t",
    yLabel: "v",
    xUnit: "s",
    yUnit: "m/s",
    xMax: 4,
    yMax: 2,
    xMajorStep: 1,
    yMajorStep: 0.5,
    curve: [
      { x: 0, y: 0 },
      { x: 2, y: 1.0 },
      { x: 4, y: 1.0 },
    ],
    questions: [
      {
        id: "a_ab",
        promptAr: "اقرأ التسارع في المرحلة الأولى AB.",
        symbolTex: "a",
        expected: 0.5,
        tolerance: 0.08,
        unitOptions: ACCEL_UNIT_OPTIONS,
        correctUnit: "m/s2",
        hintAr: "ميل الجزء المتزايد من البيان: 1,0 / 2,0.",
        decimals: 2,
      },
      {
        id: "F",
        promptAr: "احسب شدّة قوة الجرّ F.",
        symbolTex: "F",
        expected: 5.77,
        tolerance: 0.35,
        unitOptions: FORCE_UNIT_OPTIONS,
        correctUnit: "N",
        hintAr: "F cos(30°) = m·a إذن F = 5 / cos(30°).",
        decimals: 2,
      },
      {
        id: "f",
        promptAr: "استنتج شدّة قوة الاحتكاك f على الجزء BC ذي السرعة الثابتة.",
        symbolTex: "f",
        expected: 5.0,
        tolerance: 0.3,
        unitOptions: FORCE_UNIT_OPTIONS,
        correctUnit: "N",
        hintAr: "في الحركة المنتظمة تتساوى المركبة الأفقية مع الاحتكاك.",
        decimals: 2,
      },
    ],
  },
  {
    slug: "chronophotography",
    href: "/mechanics/exams/chronophotography/",
    titleAr: "قياس حركة بالتصوير المتعاقب",
    headerLabel: "تمرين تطبيقي · التصوير المتعاقب",
    statementBodyAr:
      "جسم كتلته 0,900 kg ينزلق على مستوٍ مائل بزاوية α = 35° (g = 9,8 m/s²، τ = 0,08 s). الموضعان G0=0 و G2=6 cm و G4=24 cm.",
    xLabel: "t",
    yLabel: "v",
    xUnit: "s",
    yUnit: "m/s",
    xMax: 0.64,
    yMax: 3.2,
    xMajorStep: 0.16,
    yMajorStep: 0.8,
    curve: [
      { x: 0, y: 0 },
      { x: 0.32, y: 1.5 },
      { x: 0.64, y: 3.0 },
    ],
    questions: [
      {
        id: "a",
        promptAr: "استنتج تسارع الحركة من ميل بيان السرعة.",
        symbolTex: "a",
        expected: 4.69,
        tolerance: 0.25,
        unitOptions: ACCEL_UNIT_OPTIONS,
        correctUnit: "m/s2",
        hintAr: "a = 3,0 / 0,64.",
        decimals: 2,
      },
      {
        id: "f",
        promptAr: "احسب شدّة قوة الاحتكاك المؤثرة على الجسم.",
        symbolTex: "f",
        expected: 0.94,
        tolerance: 0.1,
        unitOptions: FORCE_UNIT_OPTIONS,
        correctUnit: "N",
        hintAr: "f = m·(g sin 35° − a).",
        decimals: 2,
      },
    ],
  },
  {
    slug: "up-then-down",
    href: "/mechanics/exams/up-then-down/",
    titleAr: "صعود ثم هبوط على المائل",
    headerLabel: "تمرين تطبيقي · صعود وهبوط",
    statementBodyAr:
      "جسم كتلته 0,800 kg يُقذف صعوداً على مستوٍ مائل أملس بسرعة 4,5 m/s فيبلغ القمة عند 1,5 s ثم يتوقف على أفقي خشن بطول BC = 1,8 m.",
    xLabel: "t",
    yLabel: "v",
    xUnit: "s",
    yUnit: "m/s",
    xMax: 1.6,
    yMax: 5,
    xMajorStep: 0.4,
    yMajorStep: 1,
    curve: [
      { x: 0, y: 4.5 },
      { x: 1.5, y: 0 },
    ],
    questions: [
      {
        id: "vb",
        promptAr: "اقرأ السرعة الابتدائية عند النقطة B.",
        symbolTex: "v_B",
        expected: 4.5,
        tolerance: 0.25,
        unitOptions: SPEED_UNITS,
        correctUnit: "m/s",
        hintAr: "اقرأ الترتيب عند المبدأ t = 0.",
        decimals: 2,
      },
      {
        id: "ab",
        promptAr: "احسب المسافة AB (مساحة المثلث حتى التوقف).",
        symbolTex: "AB",
        expected: 3.375,
        tolerance: 0.2,
        unitOptions: DIST_UNITS,
        correctUnit: "m",
        hintAr: "AB = ½ × 4,5 × 1,5.",
        decimals: 2,
      },
      {
        id: "f",
        promptAr: "احسب شدّة قوة الاحتكاك على الجزء الأفقي BC = 1,8 m.",
        symbolTex: "f",
        expected: 4.5,
        tolerance: 0.3,
        unitOptions: FORCE_UNIT_OPTIONS,
        correctUnit: "N",
        hintAr: "من انحفاظ الطاقة: ½ m v_B² = f × BC.",
        decimals: 2,
      },
    ],
  },
]

export function getPlaneExamBySlug(slug: string): PlaneExamSpec | undefined {
  return PLANE_EXAMS.find((e) => e.slug === slug)
}
