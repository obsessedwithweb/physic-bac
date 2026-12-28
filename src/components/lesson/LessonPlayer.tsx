import { CheckCircle2Icon, SlidersHorizontalIcon, SparklesIcon } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import { DesignMascot } from "@/components/design/DesignMascot"
import {
  AVPlotSvg,
  MiniCurveSvg,
  ParachutistSvg,
  VTPlotSvg,
} from "@/components/lesson/LessonFigures"
import { Formula } from "@/components/primitives/Formula"
import { FocusScreenShell } from "@/components/shell/FocusScreenShell"
import { generateE10 } from "@/engine/generate/e10"
import { VerticalMotion } from "@/engine/physics/vertical-motion"
import { formatNumber } from "@/engine/units"
import type { LessonData, LessonScreen } from "@/lib/lessons"
import { cn } from "@/lib/utils"
import {
  markLessonCompleted,
  saveLessonScreen,
  useLessonProgress,
} from "@/stores/progress"

interface LessonPlayerProps {
  lesson: LessonData
}

function renderFigure(screen: LessonScreen, dragK: number) {
  switch (screen.figure) {
    case "parachutist":
    case "forces":
      return (
        <ParachutistSvg
          pLen={48}
          fLen={Math.min(48, Math.max(18, Math.round((dragK / 120) * 44)))}
          showF={true}
        />
      )
    case "vt-plot":
      return <VTPlotSvg k={dragK} />
    case "av-plot":
      return <AVPlotSvg k={dragK} />
    case "split-vt":
      return (
        <div className="grid h-full max-h-full w-full grid-cols-12 items-center gap-2">
          <div className="col-span-5 flex h-full max-h-full min-h-0 items-center justify-center">
            <ParachutistSvg
              pLen={46}
              fLen={Math.min(46, Math.max(14, Math.round((dragK / 120) * 46)))}
              showF={true}
            />
          </div>
          <div className="col-span-7 flex h-full max-h-full min-h-0 items-center justify-center">
            <VTPlotSvg k={dragK} />
          </div>
        </div>
      )
  }
}

export function LessonPlayer({ lesson }: LessonPlayerProps) {
  const progress = useLessonProgress()
  const savedIdx = progress.screenBySlug[lesson.slug] ?? 0
  const [index, setIndex] = useState<number>(() =>
    Math.min(lesson.screens.length - 1, Math.max(0, savedIdx))
  )
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [checked, setChecked] = useState<boolean>(false)
  const [dragK, setDragK] = useState<number>(80)

  const screen = lesson.screens[index]
  const isLast = index === lesson.screens.length - 1
  const e10 = useMemo(() => generateE10(0), [])
  const exploreDerived = useMemo(
    () => VerticalMotion.derive({ ...e10.params, k: dragK }),
    [e10.params, dragK]
  )

  useEffect(() => {
    saveLessonScreen(lesson.slug, index)
    if (screen.type === "recap") {
      markLessonCompleted(lesson.slug)
    }
  }, [index, lesson.slug, screen.type])

  const selectedChoice = screen.choices?.find((c) => c.id === selectedId) ?? null
  const needsAnswer =
    (screen.type === "predict" || screen.type === "check") &&
    Boolean(screen.choices?.length)
  const isCorrect = Boolean(selectedChoice?.correct)

  function handlePrimary() {
    if (needsAnswer && !checked) {
      if (!selectedChoice) return
      setChecked(true)
      return
    }
    if (needsAnswer && checked && !isCorrect) {
      // Zero-penalty retry
      setChecked(false)
      setSelectedId(null)
      return
    }
    if (isLast) {
      markLessonCompleted(lesson.slug)
      window.location.href = lesson.nextHref
      return
    }
    setIndex((i) => Math.min(lesson.screens.length - 1, i + 1))
    setSelectedId(null)
    setChecked(false)
  }

  const ctaText = needsAnswer && !checked
    ? (screen.ctaLabel ?? "تحقّق")
    : needsAnswer && checked && !isCorrect
      ? "جرّب مرة أخرى"
      : isLast
        ? lesson.nextLabel
        : (screen.ctaLabel ?? "متابعة")

  const ctaDisabled = needsAnswer && !checked && !selectedChoice

  return (
    <FocusScreenShell
      variant="lesson"
      closeHref="/mechanics/"
      step={index + 1}
      totalSteps={lesson.screens.length}
      figure={renderFigure(screen, dragK)}
      action={
        <button
          type="button"
          data-testid="primary-cta"
          disabled={ctaDisabled}
          onClick={handlePrimary}
          className={cn(
            "min-h-12 w-full rounded-2xl border-b-4 px-5 text-base font-bold text-white transition-transform duration-100 active:translate-y-[2px] active:border-b-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA]",
            ctaDisabled
              ? "cursor-not-allowed border-slate-300 bg-slate-300 text-slate-600"
              : "border-[#312E81] bg-[#4338CA]"
          )}
        >
          {ctaText}
        </button>
      }
    >
      {/* Mascot + eyebrow + question */}
      <div className="flex items-center gap-3">
        <DesignMascot
          variant="noqta"
          mood={checked ? (isCorrect ? "happy" : "think") : screen.mascotMood}
          size={44}
        />
        <div className="min-w-0 flex-1 rounded-2xl border border-indigo-100 bg-white px-4 py-2.5">
          <p className="text-base font-semibold text-[#4338CA]">{screen.eyebrow}</p>
          <h1
            data-testid="screen-question"
            className="text-lg font-bold leading-snug text-[#0F172A] sm:text-xl"
          >
            {screen.title}
          </h1>
        </div>
      </div>

      {/* Short body (at most 2 sentences) */}
      {screen.body && (
        <p className="text-base leading-relaxed text-[#334155]">{screen.body}</p>
      )}

      {/* Formula pill */}
      {screen.formula && (
        <div className="rounded-xl border border-indigo-100 bg-white px-4 py-2.5 text-center">
          <Formula tex={screen.formula} display />
        </div>
      )}

      {/* Worked example steps */}
      {screen.workedSteps && screen.workedSteps.length > 0 && (
        <ol className="flex flex-col gap-2">
          {screen.workedSteps.map((st, idx) => (
            <li
              key={st.label}
              className="flex items-start gap-2.5 rounded-xl border border-indigo-100 bg-white px-3.5 py-2.5 text-base"
            >
              <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-base font-bold text-[#312E81] tabular-nums">
                {idx + 1}
              </span>
              <div className="flex flex-1 flex-col gap-1">
                <span>{st.label}</span>
                {st.tex && <Formula tex={st.tex} />}
              </div>
            </li>
          ))}
        </ol>
      )}

      {/* Recap celebration banner */}
      {screen.type === "recap" && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-base font-bold text-emerald-900">
          <SparklesIcon className="size-5 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>أكملت هذا الدرس بنجاح</span>
        </div>
      )}

      {/* Explore slider */}
      {screen.type === "explore" && screen.exploreParam && (
        <div
          data-testid="screen-choices"
          className="flex flex-col gap-2 rounded-2xl border border-indigo-100 bg-white p-3.5"
        >
          <div className="flex items-center justify-between gap-2 text-base">
            <label
              htmlFor="lesson-explore-slider"
              className="inline-flex items-center gap-2 font-bold text-[#0F172A]"
            >
              <SlidersHorizontalIcon className="size-4" aria-hidden="true" />
              <span>{screen.exploreParam.label}</span>
              <Formula tex={screen.exploreParam.symbol} />
            </label>
            <span dir="ltr" className="font-bold text-[#4338CA] tabular-nums">
              {formatNumber(dragK)} {screen.exploreParam.unit}
            </span>
          </div>
          <input
            id="lesson-explore-slider"
            type="range"
            min={screen.exploreParam.min}
            max={screen.exploreParam.max}
            step={screen.exploreParam.step}
            value={dragK}
            onChange={(e) => setDragK(Number(e.target.value))}
            className="h-10 w-full accent-[#4338CA]"
          />
          <p className="rounded-lg bg-slate-100 px-3 py-2 text-base leading-relaxed text-[#0F172A]">
            السرعة الحدية:{" "}
            <Formula
              tex={`v_{\\ell} = ${formatNumber(exploreDerived.v_lim.value)}\\,\\mathrm{m/s}`}
            />
          </p>
        </div>
      )}

      {/* Predict curve choices (3 side-by-side) or check text choices */}
      {needsAnswer && screen.choices && (
        <div
          data-testid="screen-choices"
          role="radiogroup"
          aria-label={screen.title}
          className={cn(
            screen.choices.some((c) => c.curve)
              ? "grid grid-cols-3 gap-2"
              : "flex flex-col gap-2"
          )}
        >
          {screen.choices.map((opt) => {
            const active = selectedId === opt.id
            const showGood = checked && active && opt.correct
            const showBad = checked && active && !opt.correct
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={checked && isCorrect}
                onClick={() => {
                  if (checked) {
                    setChecked(false)
                  }
                  setSelectedId(opt.id)
                }}
                className={cn(
                  "flex min-h-12 items-center gap-2 p-2.5 text-base font-bold transition-transform duration-100 active:scale-[0.98]",
                  opt.curve ? "flex-col justify-center text-center" : "justify-between text-start",
                  showGood
                    ? "rounded-2xl border-2 border-emerald-600 bg-emerald-50 text-emerald-950"
                    : showBad
                      ? "rounded-2xl border-2 border-amber-600 bg-amber-50 text-amber-950"
                      : active
                        ? "rounded-2xl border-2 border-[#4338CA] bg-indigo-50 text-[#0F172A]"
                        : "rounded-2xl border-2 border-slate-200 bg-white text-[#0F172A]"
                )}
              >
                {opt.curve && <MiniCurveSvg kind={opt.curve} selected={active} />}
                <span className="leading-snug">{opt.label}</span>
                {!opt.curve && showGood && (
                  <CheckCircle2Icon className="size-5 shrink-0 text-emerald-700" aria-hidden="true" />
                )}
              </button>
            )
          })}
        </div>
      )}

      {/* Feedback why */}
      {checked && selectedChoice && (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "rounded-2xl border px-4 py-2.5 text-base leading-relaxed",
            selectedChoice.correct
              ? "border-emerald-200 bg-emerald-50 text-emerald-950"
              : "border-amber-200 bg-amber-50 text-amber-950"
          )}
        >
          {selectedChoice.feedback}
        </div>
      )}
    </FocusScreenShell>
  )
}
