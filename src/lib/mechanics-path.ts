export interface MechanicsPathNode {
  id: string
  slug: string
  kind: "lesson" | "exam" | "lab"
  title: string
  meta: string
  href: string
}

/**
 * Single source of truth for the vertical fall path (10 nodes: 6 lessons + 4 Wave 1 exams).
 * Every title and meta uses elegant Arabic wording with zero internal codes.
 */
export const MECHANICS_PATH_NODES: MechanicsPathNode[] = [
  {
    id: "l1",
    slug: "regimes",
    kind: "lesson",
    title: "لماذا لا يستمر المظلي في التسارع؟",
    meta: "درس تفاعلي",
    href: "/mechanics/lessons/regimes/",
  },
  {
    id: "l2",
    slug: "forces-buoyancy",
    kind: "lesson",
    title: "ما الذي يشدّه وما الذي يقاومه؟",
    meta: "درس تفاعلي",
    href: "/mechanics/lessons/forces-buoyancy/",
  },
  {
    id: "l3",
    slug: "differential-equation",
    kind: "lesson",
    title: "كيف نتنبأ بسرعته؟",
    meta: "درس تفاعلي",
    href: "/mechanics/lessons/differential-equation/",
  },
  {
    id: "l4",
    slug: "terminal-velocity",
    kind: "lesson",
    title: "إلى أين تصل السرعة؟",
    meta: "درس تفاعلي",
    href: "/mechanics/lessons/terminal-velocity/",
  },
  {
    id: "l5",
    slug: "reading-graphs",
    kind: "lesson",
    title: "كيف نقرأ ذلك من بيان؟",
    meta: "درس تفاعلي",
    href: "/mechanics/lessons/reading-graphs/",
  },
  {
    id: "ex-parachute",
    slug: "parachute",
    kind: "exam",
    title: "المظلي ومنحنى التسارع",
    meta: "تمرين تطبيقي",
    href: "/mechanics/exams/E10/",
  },
  {
    id: "l6",
    slug: "free-fall",
    kind: "lesson",
    title: "وماذا لو أزلنا الهواء؟",
    meta: "درس تفاعلي",
    href: "/mechanics/lessons/free-fall/",
  },
  {
    id: "ex-falling-body",
    slug: "falling-body-air",
    kind: "exam",
    title: "سقوط الجسم وتأثير الهواء",
    meta: "تمرين تطبيقي",
    href: "/mechanics/exams/falling-body-air/",
  },
  {
    id: "ex-light-sphere",
    slug: "light-sphere-drag",
    kind: "exam",
    title: "الكرة الخفيفة ودافعة أرخميدس",
    meta: "تمرين تطبيقي",
    href: "/mechanics/exams/light-sphere-drag/",
  },
  {
    id: "ex-balloon",
    slug: "air-balloon-fall",
    kind: "exam",
    title: "هبوط البالون والزمن المميز",
    meta: "تمرين تطبيقي",
    href: "/mechanics/exams/air-balloon-fall/",
  },
]

export const PLANE_PATH_NODES: MechanicsPathNode[] = [
  {
    id: "lp1",
    slug: "inertia",
    kind: "lesson",
    title: "لماذا يتوقف الصندوق الذي دفعته؟",
    meta: "درس تفاعلي",
    href: "/mechanics/lessons/inertia/",
  },
  {
    id: "lp2",
    slug: "galilean-frame",
    kind: "lesson",
    title: "لماذا يميل الخيط في الحافلة؟",
    meta: "درس تفاعلي",
    href: "/mechanics/lessons/galilean-frame/",
  },
  {
    id: "lp3",
    slug: "second-law",
    kind: "lesson",
    title: "دفعتان مختلفتان، أيّ تسارع؟",
    meta: "درس تفاعلي",
    href: "/mechanics/lessons/second-law/",
  },
  {
    id: "lp4",
    slug: "action-reaction",
    kind: "lesson",
    title: "من يدفع من؟",
    meta: "درس تفاعلي",
    href: "/mechanics/lessons/action-reaction/",
  },
  {
    id: "lp5",
    slug: "pull-force",
    kind: "lesson",
    title: "كيف نسحب بأقل جهد؟",
    meta: "درس تفاعلي",
    href: "/mechanics/lessons/pull-force/",
  },
  {
    id: "lp6",
    slug: "inclined-plane",
    kind: "lesson",
    title: "لماذا ينزلق على المائل؟",
    meta: "درس تفاعلي",
    href: "/mechanics/lessons/inclined-plane/",
  },
  {
    id: "lab-plane",
    slug: "plane-lab",
    kind: "lab",
    title: "مختبر المستوي",
    meta: "مختبر تفاعلي",
    href: "/mechanics/labs/plane/",
  },
  {
    id: "ex-incline-camera",
    slug: "incline-camera",
    kind: "exam",
    title: "حركة كرة على مستوٍ مائل",
    meta: "تمرين تطبيقي",
    href: "/mechanics/exams/incline-camera/",
  },
  {
    id: "lp7",
    slug: "chronophotography",
    kind: "lesson",
    title: "آلة صوّرت الحركة: ماذا نعرف؟",
    meta: "درس تفاعلي",
    href: "/mechanics/lessons/chronophotography/",
  },
  {
    id: "lp8",
    slug: "energy-conservation",
    kind: "lesson",
    title: "بأي سرعة يصل إلى الأسفل؟",
    meta: "درس تفاعلي",
    href: "/mechanics/lessons/energy-conservation/",
  },
]

export const ALL_LESSON_SLUGS = MECHANICS_PATH_NODES.filter((n) => n.kind === "lesson").map(
  (n) => n.slug
)

export function getMechanicsCounts() {
  const lessonCount =
    MECHANICS_PATH_NODES.filter((n) => n.kind === "lesson").length +
    PLANE_PATH_NODES.filter((n) => n.kind === "lesson").length
  const examCount =
    MECHANICS_PATH_NODES.filter((n) => n.kind === "exam").length +
    PLANE_PATH_NODES.filter((n) => n.kind === "exam").length
  return {
    lessonCount,
    examCount,
    totalNodes: MECHANICS_PATH_NODES.length,
  }
}
