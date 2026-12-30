import { CheckCircle2Icon } from "lucide-react"
import { useState } from "react"

import { GraphReader } from "@/components/inputs/GraphReader"
import { MECHANICS_KEYPAD_CONFIG } from "@/components/inputs/keypad-config"
import { KeypadDisplayField, MathKeypad } from "@/components/inputs/MathKeypad"
import { FocusScreenShell } from "@/components/shell/FocusScreenShell"
import { isWithinBand } from "@/engine/measure/graph"
import { formatNumber, parseNumber } from "@/engine/units"
import type { PlaneExamSpec } from "@/lib/plane-exams"
import { cn } from "@/lib/utils"
import { markExamCompleted } from "@/stores/progress"

interface PlaneExamRunnerProps {
  spec: PlaneExamSpec
}

export function PlaneExamRunner({ spec }: PlaneExamRunnerProps) {
  const [qIdx, setQIdx] = useState(0)
  const [typed, setTyped] = useState("")
  const [unit, setUnit] = useState<string | null>(null)
  const [keypadOpen, setKeypadOpen] = useState(false)
  const [readerConfirmed, setReaderConfirmed] = useState(false)
  const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle")
  const [feedback, setFeedback] = useState("")
  const [finished, setFinished] = useState(false)

  const q = spec.questions[qIdx]

  function handleCheck() {
    if (finished) {
      window.location.href = "/mechanics/"
      return
    }
    if (status === "correct") {
      if (qIdx < spec.questions.length - 1) {
        setQIdx((i) => i + 1)
        setTyped("")
        setUnit(null)
        setKeypadOpen(false)
        setStatus("idle")
        setFeedback("")
      } else {
        markExamCompleted(spec.slug)
        setFinished(true)
      }
      return
    }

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
  }

  const ctaLabel = finished
    ? "العودة إلى المسار"
    : status === "correct"
      ? qIdx < spec.questions.length - 1
        ? "السؤال التالي"
        : "إنهاء التمرين"
      : "تحقّق من الإجابة"

  return (
    <FocusScreenShell
      variant="exam"
      closeHref="/mechanics/"
      headerLabel={spec.headerLabel}
      step={finished ? spec.questions.length : qIdx + 1}
      totalSteps={spec.questions.length}
      figure={
        <GraphReader
          points={spec.curve}
          xMax={spec.xMax}
          yMax={spec.yMax}
          xMajorStep={spec.xMajorStep}
          yMajorStep={spec.yMajorStep}
          xLabel={spec.xLabel}
          yLabel={spec.yLabel}
          xUnit={spec.xUnit}
          yUnit={spec.yUnit}
          confirmed={readerConfirmed}
          onChangePoint={() => {
            if (readerConfirmed) setReaderConfirmed(false)
          }}
        />
      }
      action={
        <div className="flex flex-col gap-2">
          {!finished && (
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
          <h1 className="text-lg leading-snug font-bold text-[#0F172A]">
            {q.promptAr}
          </h1>
          <KeypadDisplayField
            symbolTex={q.symbolTex}
            value={typed}
            unitTex={q.unitOptions.find((u) => u.id === unit)?.tex}
            active={keypadOpen}
            onActivate={() => setKeypadOpen((o) => !o)}
          />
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
          <p className="text-base text-[#475569]">{spec.statementBodyAr}</p>
        </>
      )}
    </FocusScreenShell>
  )
}
