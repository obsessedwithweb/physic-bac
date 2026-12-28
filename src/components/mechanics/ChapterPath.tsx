import { CheckIcon, LockIcon, PlayIcon } from "lucide-react"
import { useEffect, useRef } from "react"

import { DesignMascot } from "@/components/design/DesignMascot"
import { DirectionProvider } from "@/components/ui/direction"
import { cn } from "@/lib/utils"
import { useLessonProgress } from "@/stores/progress"

interface PathNode {
  id: string
  slug?: string
  kind: "lesson" | "exam"
  title: string
  meta: string
  href?: string
  ready: boolean
}

const PATH_NODES: PathNode[] = [
  {
    id: "l1",
    slug: "regimes",
    kind: "lesson",
    title: "لماذا لا يستمر المظلي في التسارع؟",
    meta: "درس تفاعلي",
    href: "/mechanics/lessons/regimes/",
    ready: true,
  },
  {
    id: "l2",
    kind: "lesson",
    title: "القوى أثناء السقوط",
    meta: "قريباً",
    ready: false,
  },
  {
    id: "l3",
    slug: "differential-equation",
    kind: "lesson",
    title: "كيف نتنبأ بسرعته؟",
    meta: "درس تفاعلي",
    href: "/mechanics/lessons/differential-equation/",
    ready: true,
  },
  {
    id: "l4",
    kind: "lesson",
    title: "السرعة الحدية",
    meta: "قريباً",
    ready: false,
  },
  {
    id: "l5",
    kind: "lesson",
    title: "قراءة البيان واستخراج الثوابت",
    meta: "قريباً",
    ready: false,
  },
  {
    id: "ex1",
    kind: "exam",
    title: "تمرين تطبيقي: المظلي",
    meta: "تمرين بكالوريا",
    href: "/mechanics/exams/E10/",
    ready: true,
  },
  {
    id: "l6",
    kind: "lesson",
    title: "السقوط الحر دون هواء",
    meta: "قريباً",
    ready: false,
  },
  {
    id: "ex2",
    kind: "exam",
    title: "تدريب شامل للسقوط الشاقولي",
    meta: "قريباً",
    ready: false,
  },
]

export function ChapterPath() {
  const progress = useLessonProgress()
  const currentRef = useRef<HTMLAnchorElement | null>(null)

  const readyNodes = PATH_NODES.filter((n) => n.ready)
  const completedCount = PATH_NODES.filter(
    (n) => n.slug && progress.completed.includes(n.slug)
  ).length

  // First ready node that is not yet completed is the current node.
  const currentNode =
    readyNodes.find((n) => !n.slug || !progress.completed.includes(n.slug)) ??
    readyNodes[0]

  useEffect(() => {
    if (window.innerWidth < 1024 && currentRef.current) {
      currentRef.current.scrollIntoView({ block: "center" })
    }
  }, [])

  const row1 = PATH_NODES.slice(0, 4)
  // Reverse row 2 visually so node 5 sits below node 4 (snake flow)
  const row2 = PATH_NODES.slice(4, 8).reverse()

  function renderCircleNode(node: PathNode) {
    const isDone = Boolean(node.slug && progress.completed.includes(node.slug))
    const isCurrent = node.id === currentNode.id
    const isReady = node.ready

    const circleClass = cn(
      "flex size-16 items-center justify-center rounded-full border-b-4 transition-transform duration-100 active:translate-y-[2px] active:border-b-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA]",
      isDone
        ? "border-emerald-700 bg-emerald-600 text-white"
        : isCurrent
          ? "border-[#312E81] bg-[#4338CA] text-white"
          : isReady
            ? "border-slate-300 bg-white text-[#4338CA] ring-2 ring-indigo-100"
            : "cursor-not-allowed border-slate-300 bg-slate-200 text-slate-500"
    )

    const innerIcon = isDone ? (
      <CheckIcon className="size-6" aria-hidden="true" />
    ) : isCurrent ? (
      <PlayIcon className="size-6 fill-current" aria-hidden="true" />
    ) : isReady ? (
      <PlayIcon className="size-5" aria-hidden="true" />
    ) : (
      <LockIcon className="size-5" aria-hidden="true" />
    )

    return (
      <div className="flex flex-col items-center gap-2 text-center">
        {isCurrent && (
          <span className="rounded-full bg-amber-100 px-3 py-0.5 text-base font-bold text-amber-900 ring-1 ring-amber-400">
            ابدأ هنا
          </span>
        )}
        {isReady && node.href ? (
          <a
            ref={isCurrent ? currentRef : undefined}
            href={node.href}
            aria-label={node.title}
            className={circleClass}
          >
            {innerIcon}
          </a>
        ) : (
          <span aria-disabled="true" className={circleClass}>
            {innerIcon}
          </span>
        )}
        <div className="max-w-44">
          <p
            className={cn(
              "text-base font-bold leading-snug",
              isReady ? "text-[#0F172A]" : "text-slate-500"
            )}
          >
            {node.title}
          </p>
          <p className="text-base text-[#475569]">{node.meta}</p>
        </div>
      </div>
    )
  }

  return (
    <DirectionProvider direction="rtl">
      <div className="flex flex-col gap-6">
        {/* Header card with mascot + Arabic progress badge (0 من 8) */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-100 bg-white p-5">
          <div className="flex items-center gap-3.5">
            <DesignMascot variant="noqta" mood="happy" size={48} />
            <div className="flex flex-col gap-0.5">
              <h1 className="text-2xl font-bold text-[#0F172A]">
                السقوط الشاقولي
              </h1>
              <p className="text-base text-[#475569]">
                2 درس متاح · 1 تمرين تطبيقي
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span
              data-testid="path-progress-badge"
              className="rounded-full bg-indigo-50 px-4 py-1.5 text-base font-bold text-[#312E81] tabular-nums"
            >
              {completedCount} من {PATH_NODES.length}
            </span>
            {currentNode.href && (
              <a
                href={currentNode.href}
                data-testid="path-continue-cta"
                className="inline-flex min-h-12 items-center justify-center rounded-2xl border-b-4 border-[#312E81] bg-[#4338CA] px-6 text-base font-bold text-white transition-transform duration-100 active:translate-y-[2px] active:border-b-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA]"
              >
                متابعة
              </a>
            )}
          </div>
        </section>

        {/* Desktop (>=1024px): 4-per-row snake layout, all 8 visible without scroll */}
        <div
          data-testid="chapter-path-snake"
          className="hidden flex-col gap-6 rounded-2xl border border-indigo-100 bg-[#F4F7FC] p-6 lg:flex"
        >
          <ol className="grid grid-cols-4 items-start gap-4">
            {row1.map((node) => (
              <li key={node.id}>{renderCircleNode(node)}</li>
            ))}
          </ol>
          <ol className="grid grid-cols-4 items-start gap-4">
            {row2.map((node) => (
              <li key={node.id}>{renderCircleNode(node)}</li>
            ))}
          </ol>
        </div>

        {/* Mobile / tablet (<1024px): vertical winding path, normal page scroll (NO inner scroll box) */}
        <ol
          data-testid="chapter-path-mobile"
          className="flex flex-col items-center gap-5 rounded-2xl border border-indigo-100 bg-[#F4F7FC] px-4 py-6 lg:hidden"
        >
          {PATH_NODES.map((node, idx) => {
            const offset =
              idx % 4 === 1
                ? "translate-x-6"
                : idx % 4 === 3
                  ? "-translate-x-6"
                  : ""
            return (
              <li key={node.id} className={offset}>
                {renderCircleNode(node)}
              </li>
            )
          })}
        </ol>
      </div>
    </DirectionProvider>
  )
}
