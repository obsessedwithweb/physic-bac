import { useState } from "react"
import {
  CheckCircle2Icon,
  AlertCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react"

import { Formula } from "@/components/primitives/Formula"
import { HintLadder } from "@/components/pattern/HintLadder"
import { RecipeCard } from "@/components/pattern/RecipeCard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { checkStep, type CheckResult } from "@/engine/checker"
import type { SceneRef } from "@/engine/diagnose"
import type { E10Variant } from "@/engine/generate/e10"
import type { Pattern, PatternMode, Step } from "@/engine/patterns/types"
import { cn } from "@/lib/utils"

interface PatternPlayerProps {
  pattern: Pattern<E10Variant>
  variant: E10Variant
  mode: PatternMode
  fadedCount?: number
  onHighlightChange: (refs: SceneRef[]) => void
  onStepIndexChange: (index: number, step: Step) => void
  onComplete: (summary: {
    solved: boolean
    hintsUsed: number
    firstMistakeId?: string
  }) => void
}

export function PatternPlayer({
  pattern,
  variant,
  mode,
  fadedCount = 2,
  onHighlightChange,
  onStepIndexChange,
  onComplete,
}: PatternPlayerProps) {
  const steps = pattern.steps(variant)
  const interactiveStart =
    mode === "watch"
      ? steps.length
      : mode === "faded"
        ? Math.max(0, steps.length - fadedCount)
        : 0

  const [activeIndex, setActiveIndex] = useState(0)
  const [completedSteps, setCompletedSteps] = useState<number[]>([])
  const [draftAnswer, setDraftAnswer] = useState<unknown>(undefined)
  const [feedback, setFeedback] = useState<CheckResult | null>(null)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [stepHintsRevealed, setStepHintsRevealed] = useState(0)
  const [firstMistakeId, setFirstMistakeId] = useState<string | undefined>(
    undefined
  )
  const [finished, setFinished] = useState(false)

  const currentStep = steps[Math.min(activeIndex, steps.length - 1)]
  const isCurrentInteractive = activeIndex >= interactiveStart

  function advanceTo(nextIndex: number) {
    setDraftAnswer(undefined)
    setFeedback(null)
    setStepHintsRevealed(0)

    if (nextIndex >= steps.length) {
      setFinished(true)
      onComplete({
        solved: true,
        hintsUsed,
        firstMistakeId,
      })
      return
    }
    setActiveIndex(nextIndex)
    const nextStep = steps[nextIndex]
    onStepIndexChange(nextIndex, nextStep)
    onHighlightChange(nextStep.highlight)
  }

  function handleWatchNext() {
    setCompletedSteps((prev) =>
      prev.includes(activeIndex) ? prev : [...prev, activeIndex]
    )
    advanceTo(activeIndex + 1)
  }

  function handlePrevious() {
    const targetIndex = finished ? steps.length - 1 : activeIndex - 1
    if (targetIndex < 0) return
    setFinished(false)
    setDraftAnswer(undefined)
    setFeedback(null)
    setStepHintsRevealed(0)
    setActiveIndex(targetIndex)
    const prevStep = steps[targetIndex]
    onStepIndexChange(targetIndex, prevStep)
    onHighlightChange(prevStep.highlight)
  }

  function handleCheck() {
    const result = checkStep(currentStep, draftAnswer, variant.params)
    setFeedback(result)

    if (result.correct) {
      onHighlightChange(currentStep.highlight)
      setCompletedSteps((prev) =>
        prev.includes(activeIndex) ? prev : [...prev, activeIndex]
      )
      return
    }

    if (result.diagnosis) {
      if (!firstMistakeId) setFirstMistakeId(result.diagnosis.id)
      if (result.diagnosis.show) {
        onHighlightChange([result.diagnosis.show])
      }
    }
  }

  function handleRevealHint() {
    setStepHintsRevealed((prev) => Math.min(4, prev + 1))
    setHintsUsed((prev) => prev + 1)
  }

  function renderInteractiveInput(step: Step) {
    const spec = step.interaction

    if (spec.type === "choice") {
      const selected = String(draftAnswer ?? "")
      return (
        <div
          className="flex flex-col gap-2"
          role="radiogroup"
          aria-label={step.titleAr}
        >
          {spec.options.map((opt) => {
            const active = selected === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  setDraftAnswer(opt.id)
                  setFeedback(null)
                }}
                className={cn(
                  "flex min-h-11 w-full flex-wrap items-center justify-between gap-2 rounded-md border px-3.5 py-2.5 text-start text-sm transition-colors active:scale-[0.99]",
                  active
                    ? "border-primary bg-indigo-50 text-foreground dark:bg-indigo-950/60"
                    : "border-border bg-background text-foreground hover:bg-accent"
                )}
              >
                <span className="font-medium">{opt.labelAr}</span>
                {opt.tex && <Formula tex={opt.tex} className="text-sm" />}
              </button>
            )
          })}
        </div>
      )
    }

    if (spec.type === "multi-select") {
      const selected = Array.isArray(draftAnswer)
        ? (draftAnswer as string[])
        : []
      const toggle = (id: string) => {
        setFeedback(null)
        setDraftAnswer(
          selected.includes(id)
            ? selected.filter((x) => x !== id)
            : [...selected, id]
        )
      }
      return (
        <div className="grid grid-cols-2 gap-2">
          {spec.options.map((opt) => {
            const active = selected.includes(opt.id)
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggle(opt.id)}
                className={cn(
                  "flex min-h-12 items-center justify-between gap-2 rounded-md border px-3 py-2 text-start text-sm active:scale-[0.98]",
                  active
                    ? "border-primary bg-indigo-50 text-foreground dark:bg-indigo-950/60"
                    : "border-border bg-background text-foreground hover:bg-accent"
                )}
              >
                <span>{opt.labelAr}</span>
                {opt.tex && <Formula tex={opt.tex} />}
              </button>
            )
          })}
        </div>
      )
    }

    if (spec.type === "signs") {
      const current = (draftAnswer ?? {}) as Record<string, "+" | "-">
      const setSign = (id: string, sign: "+" | "-") => {
        setFeedback(null)
        setDraftAnswer({ ...current, [id]: sign })
      }
      return (
        <div className="flex flex-col gap-2.5">
          {spec.terms.map((term) => (
            <div
              key={term.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-background p-3"
            >
              <div className="flex items-center gap-2 text-sm">
                <span>{term.labelAr}</span>
                <Formula tex={term.tex} />
              </div>
              <div className="flex items-center gap-2">
                {(["+", "-"] as const).map((sign) => (
                  <button
                    key={sign}
                    type="button"
                    aria-label={`${term.labelAr} ${sign}`}
                    aria-pressed={current[term.id] === sign}
                    onClick={() => setSign(term.id, sign)}
                    className={cn(
                      "inline-flex size-11 items-center justify-center rounded-md border text-lg font-bold active:scale-[0.96]",
                      current[term.id] === sign
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground hover:bg-accent"
                    )}
                  >
                    {sign}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )
    }

    if (spec.type === "number") {
      const val = typeof draftAnswer === "string" ? draftAnswer : ""
      return (
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`input-${step.id}`}
            className="flex items-center gap-2 text-sm font-medium text-foreground"
          >
            <span>{spec.labelAr}</span>
            <Formula tex={spec.tex} />
          </label>
          <div className="flex items-center gap-2">
            <Input
              id={`input-${step.id}`}
              inputMode="decimal"
              dir="ltr"
              value={val}
              placeholder={spec.placeholder}
              onChange={(e) => {
                setFeedback(null)
                setDraftAnswer(e.target.value)
              }}
              className="min-h-11 max-w-44 rounded-md border border-input px-3 text-start tabular-nums"
            />
            <Formula
              tex={`\\mathrm{${spec.unit}}`}
              className="text-sm text-muted-foreground"
            />
          </div>
        </div>
      )
    }

    if (spec.type === "number-pair") {
      const current = (draftAnswer ?? {}) as Record<string, string>
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          {spec.fields.map((field) => (
            <div key={field.key} className="flex flex-col gap-1.5">
              <label
                htmlFor={`input-${step.id}-${field.key}`}
                className="flex items-center gap-2 text-sm font-medium text-foreground"
              >
                <span>{field.labelAr}</span>
                <Formula tex={field.tex} />
              </label>
              <div className="flex items-center gap-2">
                <Input
                  id={`input-${step.id}-${field.key}`}
                  inputMode="decimal"
                  dir="ltr"
                  value={current[field.key] ?? ""}
                  onChange={(e) => {
                    setFeedback(null)
                    setDraftAnswer({ ...current, [field.key]: e.target.value })
                  }}
                  className="min-h-11 rounded-md border border-input px-3 text-start tabular-nums"
                />
                <Formula
                  tex={`\\mathrm{${field.unit}}`}
                  className="shrink-0 text-sm text-muted-foreground"
                />
              </div>
            </div>
          ))}
        </div>
      )
    }

    return null
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Previous completed steps kept visible (cumulative board) */}
      {completedSteps.length > 0 && (
        <ol className="flex flex-col gap-2" aria-label="الخطوات المكتملة">
          {steps
            .filter(
              (_, i) =>
                completedSteps.includes(i) && (finished || i < activeIndex)
            )
            .map((step, i) => (
              <li
                key={step.id}
                className="flex flex-col gap-1 rounded-md border border-border bg-muted p-3 text-sm"
              >
                <div className="flex items-center gap-2 font-medium text-foreground">
                  <CheckCircle2Icon
                    className="size-4 shrink-0 text-vec-v"
                    aria-hidden="true"
                  />
                  <span className="tabular-nums">{i + 1}.</span>
                  <span>{step.titleAr}</span>
                </div>
                <p className="text-muted-foreground">{step.solutionAr}</p>
                {step.solutionTex && <Formula tex={step.solutionTex} display />}
              </li>
            ))}
        </ol>
      )}

      {/* Active step or finished summary */}
      {finished ? (
        <div className="flex flex-col gap-4">
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-sm font-medium text-foreground dark:border-emerald-700 dark:bg-emerald-950/60"
          >
            <CheckCircle2Icon
              className="size-5 shrink-0 text-vec-v"
              aria-hidden="true"
            />
            <span>
              {mode === "watch"
                ? `انتهيت من مشاهدة النمط ${pattern.id}. انتقل إلى «موجّه» أو «حلّ بنفسك».`
                : `أحسنت! أنهيت النمط ${pattern.id}${hintsUsed === 0 ? " دون تلميحات." : ` (${hintsUsed} تلميحات).`}`}
            </span>
          </div>
          <RecipeCard
            patternId={pattern.id}
            titleAr={pattern.titleAr}
            steps={pattern.recipeAr}
          />
          <Button
            type="button"
            variant="outline"
            onClick={handlePrevious}
            className="min-h-11 w-full gap-1.5 rounded-md px-4 active:scale-[0.97] sm:w-fit"
          >
            <ChevronRightIcon className="size-4" aria-hidden="true" />
            <span>العودة إلى الخطوة الأخيرة</span>
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4 rounded-lg border border-primary/40 bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-foreground">
              {activeIndex + 1}. {currentStep.titleAr}
            </h3>
            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              خطوة {activeIndex + 1} من {steps.length}
            </span>
          </div>

          {!isCurrentInteractive ? (
            <div className="flex flex-col gap-3">
              <p className="text-sm leading-relaxed text-foreground">
                {currentStep.solutionAr}
              </p>
              {currentStep.solutionTex && (
                <div className="rounded-md bg-muted px-3 py-2">
                  <Formula tex={currentStep.solutionTex} display />
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={activeIndex === 0}
                  className="min-h-11 gap-1.5 rounded-md px-4 active:scale-[0.97]"
                >
                  <ChevronRightIcon className="size-4" aria-hidden="true" />
                  <span>الخطوة السابقة</span>
                </Button>
                <Button
                  type="button"
                  onClick={handleWatchNext}
                  className="min-h-11 gap-2 rounded-md bg-primary px-5 text-primary-foreground active:scale-[0.98]"
                >
                  <span>
                    {activeIndex === steps.length - 1
                      ? "إنهاء العرض"
                      : "الخطوة التالية"}
                  </span>
                  <ChevronLeftIcon className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <p className="text-sm leading-relaxed text-foreground">
                {currentStep.promptAr}
              </p>

              {renderInteractiveInput(currentStep)}

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={activeIndex === 0}
                  className="min-h-11 gap-1.5 rounded-md px-4 active:scale-[0.97]"
                >
                  <ChevronRightIcon className="size-4" aria-hidden="true" />
                  <span>الخطوة السابقة</span>
                </Button>
                <Button
                  type="button"
                  onClick={handleCheck}
                  className="min-h-11 rounded-md bg-primary px-5 text-primary-foreground active:scale-[0.97]"
                >
                  تحقّق
                </Button>
                {feedback?.correct && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => advanceTo(activeIndex + 1)}
                    className="min-h-11 gap-1.5 rounded-md px-4 active:scale-[0.97]"
                  >
                    <span>
                      {activeIndex === steps.length - 1
                        ? "إنهاء النمط"
                        : "الخطوة التالية"}
                    </span>
                    <ChevronLeftIcon className="size-4" aria-hidden="true" />
                  </Button>
                )}
              </div>

              {feedback && (
                <div
                  role="alert"
                  aria-live="polite"
                  data-diagnosis={feedback.diagnosis?.id ?? ""}
                  className={cn(
                    "flex items-start gap-2 rounded-md border p-3 text-sm",
                    feedback.correct
                      ? "border-emerald-300 bg-emerald-50 text-foreground dark:border-emerald-700 dark:bg-emerald-950/60"
                      : "border-red-300 bg-red-50 text-foreground dark:border-red-700 dark:bg-red-950/60"
                  )}
                >
                  {feedback.correct ? (
                    <CheckCircle2Icon
                      className="mt-0.5 size-4 shrink-0 text-vec-v"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertCircleIcon
                      className="mt-0.5 size-4 shrink-0 text-destructive"
                      aria-hidden="true"
                    />
                  )}
                  <div className="flex flex-col gap-1">
                    <p>{feedback.feedbackAr}</p>
                    {feedback.correct && currentStep.solutionTex && (
                      <Formula tex={currentStep.solutionTex} className="mt-1" />
                    )}
                  </div>
                </div>
              )}

              {mode === "faded" && !feedback?.correct && (
                <HintLadder
                  hints={currentStep.hints}
                  revealedCount={stepHintsRevealed}
                  onRevealNext={handleRevealHint}
                />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
