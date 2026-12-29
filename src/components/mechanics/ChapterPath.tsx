import { CheckIcon, FastForwardIcon, PlayIcon } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { DesignMascot } from "@/components/design/DesignMascot"
import { SkipQuizDialog } from "@/components/mechanics/SkipQuizDialog"
import { DirectionProvider } from "@/components/ui/direction"
import { EXTRA_VERTICAL_FALL_EXAMS } from "@/lib/exams"
import {
  getMechanicsCounts,
  MECHANICS_PATH_NODES,
  type MechanicsPathNode,
} from "@/lib/mechanics-path"
import { cn } from "@/lib/utils"
import { useLessonProgress } from "@/stores/progress"

export function ChapterPath() {
  const progress = useLessonProgress()
  const currentRef = useRef<HTMLAnchorElement | null>(null)
  const [skipOpen, setSkipOpen] = useState(false)

  const counts = getMechanicsCounts()
  const isNodeDone = (node: MechanicsPathNode) =>
    node.kind === "lesson"
      ? progress.completed.includes(node.slug)
      : progress.completedExams.includes(node.slug)

  const completedCount = MECHANICS_PATH_NODES.filter(isNodeDone).length
  const currentNode =
    MECHANICS_PATH_NODES.find((n) => !isNodeDone(n)) ?? MECHANICS_PATH_NODES[0]

  useEffect(() => {
    if (window.innerWidth < 1024 && currentRef.current) {
      currentRef.current.scrollIntoView({ block: "center" })
    }
  }, [])

  // Compact 2 rows × 5 on desktop (row 2 reversed visually for snake flow)
  const row1 = MECHANICS_PATH_NODES.slice(0, 5)
  const row2 = MECHANICS_PATH_NODES.slice(5, 10).reverse()

  function renderCircleNode(node: MechanicsPathNode, compact = false) {
    const isDone = isNodeDone(node)
    const isCurrent = node.id === currentNode.id
    const isExam = node.kind === "exam"

    const circleClass = cn(
      "flex items-center justify-center rounded-full border-b-4 transition-transform duration-100 active:translate-y-[2px] active:border-b-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA]",
      compact ? "size-14" : "size-16",
      isDone
        ? "border-emerald-700 bg-emerald-600 text-white"
        : isCurrent
          ? "border-[#312E81] bg-[#4338CA] text-white"
          : isExam
            ? "border-[#111827]/70 bg-white text-[#111827] ring-2 ring-slate-200"
            : "border-slate-300 bg-white text-[#4338CA] ring-2 ring-indigo-100"
    )

    const innerIcon = isDone ? (
      <CheckIcon className="size-6" aria-hidden="true" />
    ) : isCurrent ? (
      <PlayIcon className="size-6 fill-current" aria-hidden="true" />
    ) : (
      <PlayIcon className="size-5" aria-hidden="true" />
    )

    return (
      <div className="flex flex-col items-center gap-1.5 text-center">
        {isCurrent ? (
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-base font-bold text-amber-900 ring-1 ring-amber-400">
            ابدأ هنا
          </span>
        ) : compact ? (
          <span className="h-7" aria-hidden="true" />
        ) : null}
        <a
          ref={isCurrent ? currentRef : undefined}
          href={node.href}
          aria-label={node.title}
          className={circleClass}
        >
          {innerIcon}
        </a>
        <div className={compact ? "max-w-[168px]" : "max-w-52"}>
          <p className="text-base font-bold leading-snug text-[#0F172A]">
            {node.title}
          </p>
          <p className="text-base text-[#475569]">{node.meta}</p>
        </div>
      </div>
    )
  }

  return (
    <DirectionProvider direction="rtl">
      <div className="flex flex-col gap-4">
        {/* Header card with mascot + Arabic progress badge (0 من 10) + skip quiz */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-white p-4">
          <div className="flex items-center gap-3">
            <DesignMascot variant="noqta" mood="happy" size={44} />
            <div className="flex flex-col">
              <h1 className="text-xl font-bold text-[#0F172A] sm:text-2xl">
                السقوط الشاقولي
              </h1>
              <p className="text-base text-[#475569]">
                {counts.lessonCount} دروس تفاعلية · {counts.examCount} تمارين تطبيقية
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              data-testid="open-skip-quiz"
              onClick={() => setSkipOpen(true)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 text-base font-semibold text-[#312E81] transition-transform active:scale-[0.98]"
            >
              <FastForwardIcon className="size-4" aria-hidden="true" />
              <span>اختبار سريع للتخطّي</span>
            </button>

            <span
              data-testid="path-progress-badge"
              className="rounded-full bg-indigo-50 px-3.5 py-1.5 text-base font-bold text-[#312E81] tabular-nums"
            >
              {completedCount} من {counts.totalNodes}
            </span>

            <a
              href={currentNode.href}
              data-testid="path-continue-cta"
              className="inline-flex min-h-11 items-center justify-center rounded-2xl border-b-4 border-[#312E81] bg-[#4338CA] px-5 text-base font-bold text-white transition-transform duration-100 active:translate-y-[2px] active:border-b-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA]"
            >
              متابعة
            </a>
          </div>
        </section>

        {/* Desktop (>=1024px): compact 2 rows × 5 snake layout, all 10 visible at 1366×650 */}
        <div
          data-testid="chapter-path-snake"
          className="hidden flex-col gap-3 rounded-2xl border border-indigo-100 bg-[#F4F7FC] px-4 py-4 lg:flex"
        >
          <ol className="grid grid-cols-5 items-start gap-2">
            {row1.map((node) => (
              <li key={node.id}>{renderCircleNode(node, true)}</li>
            ))}
          </ol>
          <ol className="grid grid-cols-5 items-start gap-2">
            {row2.map((node) => (
              <li key={node.id}>{renderCircleNode(node, true)}</li>
            ))}
          </ol>
        </div>

        {/* Mobile / tablet (<1024px): vertical winding path, normal page scroll (NO inner scroll box) */}
        <ol
          data-testid="chapter-path-mobile"
          className="flex flex-col items-center gap-5 rounded-2xl border border-indigo-100 bg-[#F4F7FC] px-4 py-6 lg:hidden"
        >
          {MECHANICS_PATH_NODES.map((node, idx) => {
            const offset =
              idx % 4 === 1
                ? "translate-x-5"
                : idx % 4 === 3
                  ? "-translate-x-5"
                  : ""
            return (
              <li key={node.id} className={offset}>
                {renderCircleNode(node, false)}
              </li>
            )
          })}
        </ol>

        {/* Wave 2 bonus practice exercises */}
        <section
          aria-labelledby="wave2-heading"
          className="flex flex-col gap-3 rounded-2xl border border-indigo-100 bg-white p-4"
        >
          <h2 id="wave2-heading" className="text-lg font-bold text-[#0F172A]">
            تمارين تطبيقية إضافية
          </h2>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {EXTRA_VERTICAL_FALL_EXAMS.map((ex) => {
              const done = progress.completedExams.includes(ex.slug)
              return (
                <a
                  key={ex.slug}
                  href={ex.href}
                  className={cn(
                    "flex min-h-14 items-center justify-between gap-2 rounded-xl border-2 px-3.5 py-2.5 text-base font-bold transition-transform active:scale-[0.98]",
                    done
                      ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                      : "border-slate-200 bg-[#FAFAF9] text-[#0F172A] hover:border-[#4338CA]"
                  )}
                >
                  <span className="leading-snug">{ex.titleAr}</span>
                  {done ? (
                    <CheckIcon className="size-5 shrink-0 text-emerald-700" aria-hidden="true" />
                  ) : (
                    <PlayIcon className="size-4 shrink-0 text-[#4338CA]" aria-hidden="true" />
                  )}
                </a>
              )
            })}
          </div>
        </section>
      </div>

      <SkipQuizDialog
        open={skipOpen}
        onClose={() => setSkipOpen(false)}
        onPassed={() => {
          window.location.href = "/mechanics/exams/E10/"
        }}
      />
    </DirectionProvider>
  )
}
