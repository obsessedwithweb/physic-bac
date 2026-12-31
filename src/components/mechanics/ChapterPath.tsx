import {
  CheckIcon,
  FastForwardIcon,
  FlaskConicalIcon,
  Globe2Icon,
  PlayIcon,
} from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { Mascot } from "@/components/brand/Mascot"
import { SkipQuizDialog } from "@/components/mechanics/SkipQuizDialog"
import { DirectionProvider } from "@/components/ui/direction"
import { EXTRA_VERTICAL_FALL_EXAMS } from "@/lib/exams"
import {
  MECHANICS_PATH_NODES,
  ORBITS_PATH_NODES,
  PLANE_PATH_NODES,
  type MechanicsPathNode,
} from "@/lib/mechanics-path"
import { ORBIT_EXAMS } from "@/lib/orbit-exams"
import { PLANE_EXAMS } from "@/lib/plane-exams"
import { cn } from "@/lib/utils"
import { useLessonProgress } from "@/stores/progress"

type TopicId = "fall" | "plane" | "orbits"

export function ChapterPath() {
  const progress = useLessonProgress()
  const currentRef = useRef<HTMLAnchorElement | null>(null)
  const [skipOpen, setSkipOpen] = useState(false)
  const [topic, setTopic] = useState<TopicId>("fall")

  const nodes =
    topic === "fall"
      ? MECHANICS_PATH_NODES
      : topic === "plane"
        ? PLANE_PATH_NODES
        : ORBITS_PATH_NODES
  const isNodeDone = (node: MechanicsPathNode) =>
    node.kind === "lesson"
      ? progress.completed.includes(node.slug)
      : node.kind === "exam"
        ? progress.completedExams.includes(node.slug)
        : false

  const completedCount = nodes.filter(isNodeDone).length
  const currentNode =
    nodes.find((n) => !n.comingSoon && !isNodeDone(n)) ?? nodes[0]

  useEffect(() => {
    if (window.innerWidth < 1024 && currentRef.current) {
      currentRef.current.scrollIntoView({ block: "center" })
    }
  }, [topic])

  // Compact 2 rows × 5 on desktop (row 2 reversed visually for snake flow)
  const row1 = nodes.slice(0, 5)
  const row2 = nodes.slice(5, 10).reverse()

  const extraExams =
    topic === "fall"
      ? EXTRA_VERTICAL_FALL_EXAMS.map((e) => ({
          slug: e.slug,
          href: e.href,
          titleAr: e.titleAr,
        }))
      : topic === "plane"
        ? PLANE_EXAMS.map((e) => ({
            slug: e.slug,
            href: e.href,
            titleAr: e.titleAr,
          }))
        : ORBIT_EXAMS.filter(
            (e) => e.slug !== "geostationary-earth-satellite"
          ).map((e) => ({
            slug: e.slug,
            href: e.href,
            titleAr: e.titleAr,
          }))

  function renderCircleNode(node: MechanicsPathNode, compact = false) {
    const isDone = isNodeDone(node)
    const isSoon = Boolean(node.comingSoon)
    const isCurrent = !isSoon && node.id === currentNode.id
    const isExam = node.kind === "exam"
    const isLab = node.kind === "lab"

    const circleClass = cn(
      "flex items-center justify-center rounded-full border-b-4 transition-transform duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA]",
      !isSoon && "active:translate-y-[2px] active:border-b-2",
      compact ? "size-14" : "size-16",
      isSoon
        ? "cursor-default border-slate-200 bg-slate-100 text-slate-400"
        : isDone
          ? "border-emerald-700 bg-emerald-600 text-white"
          : isCurrent
            ? "border-[#312E81] bg-[#4338CA] text-white"
            : isLab
              ? "border-amber-600 bg-amber-100 text-amber-900 ring-2 ring-amber-200"
              : isExam
                ? "border-[#111827]/70 bg-white text-[#111827] ring-2 ring-slate-200"
                : "border-slate-300 bg-white text-[#4338CA] ring-2 ring-indigo-100"
    )

    const innerIcon = isSoon ? (
      <PlayIcon className="size-5 opacity-45" aria-hidden="true" />
    ) : isDone ? (
      <CheckIcon className="size-6" aria-hidden="true" />
    ) : isLab ? (
      topic === "orbits" ? (
        <Globe2Icon className="size-6" aria-hidden="true" />
      ) : (
        <FlaskConicalIcon className="size-6" aria-hidden="true" />
      )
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
        {isSoon ? (
          <span aria-label={`${node.title} (قريباً)`} className={circleClass}>
            {innerIcon}
          </span>
        ) : (
          <a
            ref={isCurrent ? currentRef : undefined}
            href={node.href}
            aria-label={node.title}
            className={circleClass}
          >
            {innerIcon}
          </a>
        )}
        <div className={compact ? "max-w-[168px]" : "max-w-52"}>
          <p className="text-base leading-snug font-bold text-foreground">
            {node.title}
          </p>
          <p className="text-base text-muted-foreground">{node.meta}</p>
        </div>
      </div>
    )
  }

  return (
    <DirectionProvider direction="rtl">
      <div className="flex flex-col gap-3">
        {/* Topic switcher + direct link to interactive Plane Lab */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="محاور الوحدة"
            className="inline-flex rounded-2xl border border-border bg-card p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={topic === "fall"}
              onClick={() => setTopic("fall")}
              className={cn(
                "min-h-9 rounded-xl px-4 text-base font-bold transition-colors",
                topic === "fall"
                  ? "bg-[#4338CA] text-white"
                  : "text-foreground hover:bg-indigo-50 dark:hover:bg-slate-700"
              )}
            >
              السقوط الشاقولي
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={topic === "plane"}
              onClick={() => setTopic("plane")}
              className={cn(
                "min-h-9 rounded-xl px-3.5 text-sm font-bold transition-colors sm:px-4 sm:text-base",
                topic === "plane"
                  ? "bg-[#4338CA] text-white"
                  : "text-foreground hover:bg-indigo-50 dark:hover:bg-slate-700"
              )}
            >
              قوانين نيوتن والمستوي
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={topic === "orbits"}
              onClick={() => setTopic("orbits")}
              className={cn(
                "min-h-9 rounded-xl px-3.5 text-sm font-bold transition-colors sm:px-4 sm:text-base",
                topic === "orbits"
                  ? "bg-[#4338CA] text-white"
                  : "text-foreground hover:bg-indigo-50 dark:hover:bg-slate-700"
              )}
            >
              الكواكب والأقمار
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/mechanics/labs/plane/"
              data-testid="open-plane-lab-link"
              className="inline-flex min-h-10 items-center gap-2 rounded-2xl border-2 border-amber-400 bg-amber-50 px-3.5 text-sm font-bold text-amber-950 transition-transform active:scale-[0.98] sm:text-base"
            >
              <FlaskConicalIcon
                className="size-4 shrink-0"
                aria-hidden="true"
              />
              <span>مختبر المستوي</span>
            </a>
            <a
              href="/mechanics/labs/orbits/"
              data-testid="open-orbits-lab-link"
              className="inline-flex min-h-10 items-center gap-2 rounded-2xl border-2 border-sky-400 bg-[#0B1220] px-3.5 text-sm font-bold text-sky-100 transition-transform active:scale-[0.98] sm:text-base"
            >
              <Globe2Icon
                className="size-4 shrink-0 text-sky-400"
                aria-hidden="true"
              />
              <span>عالمي</span>
            </a>
          </div>
        </div>

        {/* Header card with mascot + Arabic progress badge (0 من 10) + skip quiz */}
        <section className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-border bg-card px-4 py-3">
          <div className="flex items-center gap-3">
            <Mascot variant="noqta" mood="happy" size={44} />
            <div className="flex flex-col">
              <h1 className="text-xl font-bold text-foreground sm:text-2xl">
                {topic === "fall"
                  ? "السقوط الشاقولي"
                  : topic === "plane"
                    ? "قوانين نيوتن والمستوي"
                    : "حركة الكواكب والأقمار"}
              </h1>
              <p className="text-base text-muted-foreground">
                {
                  nodes.filter((n) => n.kind === "lesson" && !n.comingSoon)
                    .length
                }{" "}
                دروس تفاعلية ·{" "}
                {nodes.filter((n) => n.kind === "exam" && !n.comingSoon)
                  .length + extraExams.length}{" "}
                تمارين تطبيقية
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {topic === "fall" && (
              <button
                type="button"
                data-testid="open-skip-quiz"
                onClick={() => setSkipOpen(true)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 text-base font-semibold text-[#312E81] transition-transform active:scale-[0.98]"
              >
                <FastForwardIcon className="size-4" aria-hidden="true" />
                <span>اختبار سريع للتخطّي</span>
              </button>
            )}

            <span
              data-testid="path-progress-badge"
              className="rounded-full bg-indigo-50 px-3.5 py-1.5 text-base font-bold text-[#312E81] tabular-nums"
            >
              {completedCount} من {nodes.length}
            </span>

            <a
              href={currentNode.href}
              data-testid="path-continue-cta"
              className="inline-flex min-h-11 items-center justify-center rounded-2xl border-b-4 border-[#312E81] bg-[#4338CA] px-5 text-base font-bold text-white transition-transform duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA] active:translate-y-[2px] active:border-b-2"
            >
              متابعة
            </a>
          </div>
        </section>

        {/* Desktop (>=1024px): compact 2 rows × 5 snake layout, all 10 visible at 1366×650 */}
        <div
          data-testid="chapter-path-snake"
          className="hidden flex-col gap-2 rounded-2xl border border-border bg-background px-4 py-2.5 lg:flex"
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
          className="flex flex-col items-center gap-5 rounded-2xl border border-border bg-background px-4 py-6 lg:hidden"
        >
          {nodes.map((node, idx) => {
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

        {/* Extra practice exercises for the active topic */}
        {extraExams.length > 0 && (
          <section
            aria-labelledby="extra-exercises-heading"
            className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4"
          >
            <h2
              id="extra-exercises-heading"
              className="text-lg font-bold text-foreground"
            >
              تمارين تطبيقية إضافية
            </h2>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {extraExams.map((ex) => {
                const done = progress.completedExams.includes(ex.slug)
                return (
                  <a
                    key={ex.slug}
                    href={ex.href}
                    className={cn(
                      "flex min-h-14 items-center justify-between gap-2 rounded-xl border-2 px-3.5 py-2.5 text-base font-bold transition-transform active:scale-[0.98]",
                      done
                        ? "border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-100"
                        : "border-border bg-background text-foreground hover:border-[#4338CA]"
                    )}
                  >
                    <span className="leading-snug">{ex.titleAr}</span>
                    {done ? (
                      <CheckIcon
                        className="size-5 shrink-0 text-emerald-700"
                        aria-hidden="true"
                      />
                    ) : (
                      <PlayIcon
                        className="size-4 shrink-0 text-[#4338CA]"
                        aria-hidden="true"
                      />
                    )}
                  </a>
                )
              })}
            </div>
          </section>
        )}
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
