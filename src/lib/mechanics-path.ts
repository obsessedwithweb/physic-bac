export interface MechanicsPathNode {
  id: string
  slug: string
  kind: "lesson" | "exam"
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

export const ALL_LESSON_SLUGS = MECHANICS_PATH_NODES.filter((n) => n.kind === "lesson").map(
  (n) => n.slug
)

export function getMechanicsCounts() {
  const lessonCount = MECHANICS_PATH_NODES.filter((n) => n.kind === "lesson").length
  const examCount = MECHANICS_PATH_NODES.filter((n) => n.kind === "exam").length
  return {
    lessonCount,
    examCount,
    totalNodes: MECHANICS_PATH_NODES.length,
  }
}
