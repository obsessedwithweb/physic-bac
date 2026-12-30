import { CheckCircle2Icon } from "lucide-react"
import { useMemo, useState } from "react"

import { GraphReader, type GraphPoint } from "@/components/inputs/GraphReader"
import {
  ACCEL_UNIT_OPTIONS,
  FORCE_UNIT_OPTIONS,
  MECHANICS_KEYPAD_CONFIG,
  type UnitOption,
} from "@/components/inputs/keypad-config"
import { KeypadDisplayField, MathKeypad } from "@/components/inputs/MathKeypad"
import { Formula } from "@/components/primitives/Formula"
import { FocusScreenShell } from "@/components/shell/FocusScreenShell"
import { isWithinBand } from "@/engine/measure/graph"
import { formatNumber, parseNumber } from "@/engine/units"
import { cn } from "@/lib/utils"
import { markExamCompleted } from "@/stores/progress"

interface E11Question {
  id: string
  prompt: string
  symbolTex: string
  expected: number
  tolerance: number
  unitOptions: UnitOption[]
  correctUnit: string
  hint: string
}

const E11_QUESTIONS: E11Question[] = [
  {
    id: "v0",
    prompt: "عيّن من البيان قيمة السرعة الابتدائية عند اللحظة صفر.",
    symbolTex: "v_0",
    expected: 0.08,
    tolerance: 0.01,
    unitOptions: [
      { id: "m/s", tex: "\\mathrm{m/s}", labelAr: "م/ث" },
      { id: "m/s2", tex: "\\mathrm{m/s^2}", labelAr: "م/ث²" },
      { id: "m", tex: "\\mathrm{m}", labelAr: "متر" },
      { id: "s", tex: "\\mathrm{s}", labelAr: "ثانية" },
    ],
    correctUnit: "m/s",
    hint: "اقرأ نقطة تقاطع المستقيم مع محور السرعة عند t = 0.",
  },
  {
    id: "a",
    prompt: "احسب تسارع حركة الكرة انطلاقاً من ميل البيان.",
    symbolTex: "a",
    expected: 2.0,
    tolerance: 0.15,
    unitOptions: ACCEL_UNIT_OPTIONS,
    correctUnit: "m/s2",
    hint: "احسب Δv / Δt بين نقطتين واضحتين على المستقيم.",
  },
  {
    id: "f",
    prompt: "استنتج شدّة قوة الاحتكاك علماً أن a0 = 3,35 m/s² و m = 0,10 kg.",
    symbolTex: "f",
    expected: 0.135,
    tolerance: 0.01,
    unitOptions: FORCE_UNIT_OPTIONS,
    correctUnit: "N",
    hint: "f = m × (a0 − a).",
  },
]

export function E11ExamRunner() {
  const [qIdx, setQIdx] = useState(0)
  const [typed, setTyped] = useState("")
  const [unit, setUnit] = useState<string | null>(null)
  const [keypadOpen, setKeypadOpen] = useState(false)
  const [readerConfirmed, setReaderConfirmed] = useState(false)
  const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle")
  const [feedback, setFeedback] = useState("")
  const [finished, setFinished] = useState(false)

  const q = E11_QUESTIONS[qIdx]

  const curve = useMemo<GraphPoint[]>(
    () => [
      { x: 0, y: 0.08 },
      { x: 0.04, y: 0.16 },
      { x: 0.08, y: 0.24 },
      { x: 0.12, y: 0.32 },
      { x: 0.16, y: 0.4 },
    ],
    []
  )

  function handleCheck() {
    if (finished) {
      window.location.href = "/mechanics/"
      return
    }
    if (status === "correct") {
      if (qIdx < E11_QUESTIONS.length - 1) {
        setQIdx((i) => i + 1)
        setTyped("")
        setUnit(null)
        setKeypadOpen(false)
        setStatus("idle")
        setFeedback("")
      } else {
        markExamCompleted("incline-camera")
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
      setFeedback(q.hint)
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
    setFeedback(`إجابة صحيحة: ${formatNumber(q.expected, 3)}.`)
  }

  const ctaLabel = finished
    ? "العودة إلى المسار"
    : status === "correct"
      ? qIdx < E11_QUESTIONS.length - 1
        ? "السؤال التالي"
        : "إنهاء التمرين"
      : "تحقّق من الإجابة"

  return (
    <FocusScreenShell
      variant="exam"
      closeHref="/mechanics/"
      headerLabel="تمرين تطبيقي · حركة كرة على مستوٍ مائل"
      step={finished ? E11_QUESTIONS.length : qIdx + 1}
      totalSteps={E11_QUESTIONS.length}
      figure={
        <GraphReader
          points={curve}
          xMax={0.16}
          yMax={0.44}
          xMajorStep={0.04}
          yMajorStep={0.08}
          xLabel="t"
          yLabel="v"
          xUnit="s"
          yUnit="m/s"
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
            <span>أنهيت تمرين المستوي المائل بنجاح</span>
          </div>
          <p className="text-base text-[#334155]">
            يمكنك العودة إلى المسار أو إعادة استكشاف المختبر.
          </p>
        </div>
      ) : (
        <>
          <h1 className="text-lg leading-snug font-bold text-[#0F172A]">
            {q.prompt}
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
          <p className="text-base text-[#475569]">
            معطيات: <Formula tex={"m = 0{,}10\\,\\mathrm{kg}"} /> ·{" "}
            <Formula tex={"a_0 = 3{,}35\\,\\mathrm{m/s^2}"} />
          </p>
        </>
      )}
    </FocusScreenShell>
  )
}
