import { CheckCircle2Icon, RotateCcwIcon } from "lucide-react"
import { useState } from "react"

import { OrbitExamDiagram } from "@/components/exam/OrbitExamFigures"
import { GraphReader } from "@/components/inputs/GraphReader"
import { MECHANICS_KEYPAD_CONFIG } from "@/components/inputs/keypad-config"
import { KeypadDisplayField, MathKeypad } from "@/components/inputs/MathKeypad"
import { FocusScreenShell } from "@/components/shell/FocusScreenShell"
import { isWithinBand } from "@/engine/measure/graph"
import { formatNumber, parseNumber } from "@/engine/units"
import type { OrbitExamSpec } from "@/lib/orbit-exams"
import { cn } from "@/lib/utils"
import { markExamCompleted } from "@/stores/progress"

interface OrbitExamRunnerProps {
  spec: OrbitExamSpec
}

export function OrbitExamRunner({ spec }: OrbitExamRunnerProps) {
  const [qIdx, setQIdx] = useState(0)
  const [typed, setTyped] = useState("")
  const [unit, setUnit] = useState<string | null>(null)
  const [keypadOpen, setKeypadOpen] = useState(false)
  const [readerConfirmed, setReaderConfirmed] = useState(false)
  const [choiceId, setChoiceId] = useState<string | null>(null)
  const [multiIds, setMultiIds] = useState<string[]>([])
  const [orderIds, setOrderIds] = useState<string[]>([])
  const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle")
  const [feedback, setFeedback] = useState("")
  const [finished, setFinished] = useState(false)

  const q = spec.questions[qIdx]

  function resetQuestionState() {
    setTyped("")
    setUnit(null)
    setKeypadOpen(false)
    setChoiceId(null)
    setMultiIds([])
    setOrderIds([])
    setStatus("idle")
    setFeedback("")
  }

  function handleCheck() {
    if (finished) {
      window.location.href = "/mechanics/"
      return
    }
    if (status === "correct") {
      if (qIdx < spec.questions.length - 1) {
        setQIdx((i) => i + 1)
        resetQuestionState()
      } else {
        markExamCompleted(spec.slug)
        setFinished(true)
      }
      return
    }

    if (q.kind === "numeric") {
      const val = parseNumber(typed)
      if (val === null) {
        setStatus("wrong")
        setFeedback("أدخل قيمة عددية باستعمال لوحة المفاتيح.")
        return
      }
      if (!isWithinBand(val, q.expected, q.tolerance)) {
        setStatus("wrong")
        setFeedback(q.hintAr)
        return
      }
      if (unit && unit !== q.correctUnit) {
        setStatus("wrong")
        setFeedback("القيمة العددية صحيحة، لكن تحقّق من وحدة القياس.")
        return
      }
      setKeypadOpen(false)
      setReaderConfirmed(true)
      setStatus("correct")
      setFeedback(`إجابة صحيحة: ${formatNumber(q.expected, q.decimals ?? 3)}.`)
      return
    }

    if (q.kind === "choice") {
      const picked = q.choices.find((c) => c.id === choiceId)
      if (!picked) {
        setStatus("wrong")
        setFeedback("اختر إجابة أولاً.")
        return
      }
      setStatus(picked.correct ? "correct" : "wrong")
      setFeedback(picked.feedback)
      return
    }

    if (q.kind === "multi") {
      const correctIds = q.options.filter((o) => o.correct).map((o) => o.id)
      const ok =
        multiIds.length === correctIds.length &&
        correctIds.every((id) => multiIds.includes(id))
      if (ok) {
        setStatus("correct")
        setFeedback(q.successFeedbackAr)
      } else {
        setStatus("wrong")
        setFeedback(q.hintAr)
      }
      return
    }

    // kind === "order"
    const exact =
      orderIds.length === q.correctOrder.length &&
      q.correctOrder.every((id, idx) => orderIds[idx] === id)
    if (exact) {
      setStatus("correct")
      setFeedback(q.successFeedbackAr)
    } else {
      setStatus("wrong")
      setFeedback(q.hintAr)
    }
  }

  const ctaLabel = finished
    ? "العودة إلى المسار"
    : status === "correct"
      ? qIdx < spec.questions.length - 1
        ? "السؤال التالي"
        : "إنهاء التمرين"
      : "تحقّق من الإجابة"

  const figureNode = spec.plot ? (
    <GraphReader
      points={spec.plot.points}
      xMax={spec.plot.xMax}
      yMax={spec.plot.yMax}
      xMajorStep={spec.plot.xMajorStep}
      yMajorStep={spec.plot.yMajorStep}
      xLabel={spec.plot.xLabel}
      yLabel={spec.plot.yLabel}
      xUnit={spec.plot.xUnit}
      yUnit={spec.plot.yUnit}
      confirmed={readerConfirmed}
      onChangePoint={() => {
        if (readerConfirmed) setReaderConfirmed(false)
      }}
    />
  ) : spec.diagram ? (
    <OrbitExamDiagram diagram={spec.diagram} />
  ) : undefined

  return (
    <FocusScreenShell
      variant="exam"
      closeHref="/mechanics/"
      headerLabel={spec.headerLabel}
      step={finished ? spec.questions.length : qIdx + 1}
      totalSteps={spec.questions.length}
      figure={figureNode}
      action={
        <div className="flex flex-col gap-2">
          {!finished && q.kind === "numeric" && (
            <MathKeypad
              config={MECHANICS_KEYPAD_CONFIG}
              value={typed}
              onChange={(next) => {
                setTyped(next)
                if (status !== "idle") setStatus("idle")
              }}
              unitOptions={q.unitOptions}
              selectedUnit={unit}
              onSelectUnit={setUnit}
              open={keypadOpen}
              onSubmit={handleCheck}
              onClose={() => setKeypadOpen(false)}
            />
          )}
          <button
            type="button"
            data-testid="primary-cta"
            onClick={handleCheck}
            className="min-h-12 w-full rounded-xl border-2 border-[#111827] bg-[#111827] px-5 text-base font-bold text-white shadow-[0_3px_0_#111827] active:translate-y-[2px] active:shadow-[0_1px_0_#111827]"
          >
            {ctaLabel}
          </button>
        </div>
      }
    >
      {finished ? (
        <div className="flex flex-col gap-2 rounded-xl border-2 border-[#111827] bg-white p-4">
          <div className="flex items-center gap-2 text-lg font-bold text-emerald-800">
            <CheckCircle2Icon className="size-6 shrink-0" aria-hidden="true" />
            <span>أنهيت التمرين بنجاح</span>
          </div>
          <p className="text-base text-[#334155]">
            يمكنك العودة إلى المسار أو تجربة تمرين آخر.
          </p>
        </div>
      ) : (
        <>
          <h1 className="text-lg font-bold leading-snug text-[#0F172A]">{q.promptAr}</h1>

          {q.kind === "numeric" && (
            <KeypadDisplayField
              symbolTex={q.symbolTex}
              value={typed}
              unitTex={q.unitOptions.find((u) => u.id === unit)?.tex}
              active={keypadOpen}
              onActivate={() => setKeypadOpen((o) => !o)}
            />
          )}

          {q.kind === "choice" && (
            <div className="flex flex-col gap-2" role="radiogroup" aria-label={q.promptAr}>
              {q.choices.map((ch) => {
                const active = choiceId === ch.id
                return (
                  <button
                    key={ch.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      setChoiceId(ch.id)
                      if (status !== "idle") setStatus("idle")
                    }}
                    className={cn(
                      "min-h-12 rounded-xl border-2 px-3.5 py-2.5 text-start text-base font-semibold transition-transform active:scale-[0.98]",
                      active
                        ? "border-[#111827] bg-slate-100 text-[#0F172A]"
                        : "border-slate-300 bg-white text-[#0F172A]"
                    )}
                  >
                    {ch.label}
                  </button>
                )
              })}
            </div>
          )}

          {q.kind === "multi" && (
            <div className="flex flex-col gap-2">
              {q.options.map((opt) => {
                const checked = multiIds.includes(opt.id)
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={checked}
                    onClick={() => {
                      setMultiIds((prev) =>
                        prev.includes(opt.id) ? prev.filter((x) => x !== opt.id) : [...prev, opt.id]
                      )
                      if (status !== "idle") setStatus("idle")
                    }}
                    className={cn(
                      "flex min-h-12 items-center justify-between gap-2 rounded-xl border-2 px-3.5 py-2.5 text-start text-base font-semibold",
                      checked
                        ? "border-[#111827] bg-slate-100 text-[#0F172A]"
                        : "border-slate-300 bg-white text-[#0F172A]"
                    )}
                  >
                    <span>{opt.label}</span>
                    {checked && <CheckCircle2Icon className="size-5 shrink-0 text-[#111827]" aria-hidden="true" />}
                  </button>
                )
              })}
            </div>
          )}

          {q.kind === "order" && (
            <div className="flex flex-col gap-2">
              <div className="flex min-h-14 flex-wrap items-center gap-1.5 rounded-xl border-2 border-dashed border-slate-400 bg-slate-50 p-2">
                {orderIds.length === 0 ? (
                  <span className="text-sm text-[#475569]">اضغط على الخطوات بالترتيب الصحيح...</span>
                ) : (
                  orderIds.map((id, idx) => {
                    const tile = q.tiles.find((t) => t.id === id)
                    if (!tile) return null
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          if (status === "correct") return
                          setOrderIds((prev) => prev.filter((x) => x !== id))
                          setStatus("idle")
                        }}
                        className="rounded-lg bg-[#111827] px-2.5 py-1.5 text-sm font-bold text-white"
                      >
                        {idx + 1}. {tile.text}
                      </button>
                    )
                  })
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {q.tiles
                  .filter((t) => !orderIds.includes(t.id))
                  .map((tile) => (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => {
                        setOrderIds((prev) => [...prev, tile.id])
                        setStatus("idle")
                      }}
                      className="min-h-10 rounded-lg border-2 border-slate-300 bg-white px-3 py-1.5 text-start text-sm font-semibold text-[#0F172A]"
                    >
                      {tile.text}
                    </button>
                  ))}
              </div>
              {orderIds.length > 0 && status === "wrong" && (
                <button
                  type="button"
                  onClick={() => {
                    setOrderIds([])
                    setStatus("idle")
                  }}
                  className="inline-flex w-fit items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-sm font-semibold text-amber-950"
                >
                  <RotateCcwIcon className="size-3.5" aria-hidden="true" />
                  إعادة الترتيب
                </button>
              )}
            </div>
          )}

          {feedback && (
            <div
              role="status"
              aria-live="polite"
              className={cn(
                "rounded-xl border px-3.5 py-2 text-base",
                status === "correct"
                  ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                  : "border-amber-300 bg-amber-50 text-amber-950"
              )}
            >
              {feedback}
            </div>
          )}

          {spec.noteAr && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold leading-relaxed text-amber-950">
              {spec.noteAr}
            </p>
          )}
          <p className="text-base text-[#475569]">{spec.statementBodyAr}</p>
        </>
      )}
    </FocusScreenShell>
  )
}
