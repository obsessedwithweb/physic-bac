import {
  CheckCircle2Icon,
  ChevronDownIcon,
  ChevronUpIcon,
  RefreshCwIcon,
} from "lucide-react"
import { useMemo, useState } from "react"

import { AVPlotSvg } from "@/components/lesson/LessonFigures"
import { Formula } from "@/components/primitives/Formula"
import { FocusScreenShell } from "@/components/shell/FocusScreenShell"
import { isWithinBand } from "@/engine/measure/graph"
import { generateE10 } from "@/engine/generate/e10"
import { VerticalMotion } from "@/engine/physics/vertical-motion"
import { formatNumber, parseNumber } from "@/engine/units"
import { cn } from "@/lib/utils"

interface ExamQuestion {
  id: string
  prompt: string
  symbolTex: string
  unitTex: string
  expected: number
  tolerance: number
  hint: string
}

export function E10ExamRunner() {
  const [seed, setSeed] = useState<number>(0)
  const [qIndex, setQIndex] = useState<number>(0)
  const [statementOpen, setStatementOpen] = useState<boolean>(false)
  const [input, setInput] = useState<string>("")
  const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle")
  const [feedback, setFeedback] = useState<string>("")
  const [finished, setFinished] = useState<boolean>(false)

  const variant = useMemo(() => generateE10(seed), [seed])
  const derived = useMemo(
    () => VerticalMotion.derive(variant.params),
    [variant.params]
  )

  const questions: ExamQuestion[] = useMemo(
    () => [
      {
        id: "a0",
        prompt: "عيّن بيانياً قيمة التسارع الابتدائي للمظلي.",
        symbolTex: "a_0",
        unitTex: "\\mathrm{m/s^2}",
        expected: derived.a0.value,
        tolerance: 0.4,
        hint: "اقرأ نقطة تقاطع المستقيم مع محور التسارع عندما تكون السرعة معدومة.",
      },
      {
        id: "vlim",
        prompt: "عيّن بيانياً قيمة السرعة الحدية للمظلي.",
        symbolTex: "v_{\\ell}",
        unitTex: "\\mathrm{m/s}",
        expected: derived.v_lim.value,
        tolerance: 0.5,
        hint: "السرعة الحدية هي نقطة تقاطع المستقيم مع محور السرعة عندما ينعدم التسارع.",
      },
      {
        id: "k",
        prompt: "احسب قيمة معامل الاحتكاك الخطي للهواء.",
        symbolTex: "k",
        unitTex: "\\mathrm{kg/s}",
        expected: variant.params.k,
        tolerance: Math.max(1, variant.params.k * 0.03),
        hint: "في النظام الدائم ينعدم التسارع، إذن k = m g / vℓ.",
      },
    ],
    [derived.a0.value, derived.v_lim.value, variant.params.k]
  )

  const q = questions[qIndex]

  function handleCheck() {
    if (finished) {
      window.location.href = "/mechanics/"
      return
    }
    if (status === "correct") {
      if (qIndex < questions.length - 1) {
        setQIndex((i) => i + 1)
        setInput("")
        setStatus("idle")
        setFeedback("")
      } else {
        setFinished(true)
      }
      return
    }
    const parsed = parseNumber(input)
    if (parsed === null || Number.isNaN(parsed)) {
      setStatus("wrong")
      setFeedback("أدخل قيمة عددية صالحة ثم أعد المحاولة.")
      return
    }
    if (isWithinBand(parsed, q.expected, q.tolerance)) {
      setStatus("correct")
      setFeedback(`إجابة صحيحة: ${formatNumber(q.expected)}.`)
    } else {
      setStatus("wrong")
      setFeedback(q.hint)
    }
  }

  function handleNewNumbers() {
    setSeed((s) => s + 1)
    setQIndex(0)
    setInput("")
    setStatus("idle")
    setFeedback("")
    setFinished(false)
  }

  const ctaLabel = finished
    ? "العودة إلى المسار"
    : status === "correct"
      ? qIndex < questions.length - 1
        ? "السؤال التالي"
        : "إنهاء التمرين"
      : "تحقّق من الإجابة"

  return (
    <FocusScreenShell
      variant="exam"
      closeHref="/mechanics/"
      headerLabel="تمرين تطبيقي · السقوط الشاقولي"
      step={finished ? questions.length : qIndex + 1}
      totalSteps={questions.length}
      figure={<AVPlotSvg k={variant.params.k} seed={seed} />}
      action={
        <button
          type="button"
          data-testid="primary-cta"
          onClick={handleCheck}
          className="min-h-12 w-full rounded-xl border-2 border-[#111827] bg-[#111827] px-5 text-base font-bold text-white shadow-[0_3px_0_#111827] transition-transform duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827] active:translate-y-[2px] active:shadow-[0_1px_0_#111827]"
        >
          {ctaLabel}
        </button>
      }
    >
      {/* Collapsible statement */}
      <div className="rounded-xl border-2 border-slate-300 bg-white">
        <button
          type="button"
          aria-expanded={statementOpen}
          onClick={() => setStatementOpen((v) => !v)}
          className="flex min-h-11 w-full items-center justify-between gap-2 px-3.5 text-start text-base font-semibold text-[#1E293B]"
        >
          <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span>المعطيات:</span>
            <Formula
              tex={`m = ${formatNumber(variant.params.m)}\\,\\mathrm{kg}`}
            />
            <span aria-hidden="true">·</span>
            <Formula
              tex={`g = ${formatNumber(variant.params.g)}\\,\\mathrm{m/s^2}`}
            />
          </span>
          {statementOpen ? (
            <ChevronUpIcon
              className="size-5 shrink-0 text-slate-600"
              aria-hidden="true"
            />
          ) : (
            <ChevronDownIcon
              className="size-5 shrink-0 text-slate-600"
              aria-hidden="true"
            />
          )}
        </button>
        {statementOpen && (
          <p className="border-t border-slate-200 px-3.5 py-2.5 text-base leading-relaxed text-[#334155]">
            يسقط مظلي دون سرعة ابتدائية باحتكاك خطي{" "}
            <Formula tex={"f = k\\,v"} /> وتُهمل دافعة أرخميدس.
          </p>
        )}
      </div>

      {finished ? (
        <div className="flex flex-col gap-3 rounded-xl border-2 border-[#111827] bg-white p-4">
          <div className="flex items-center gap-2 text-lg font-bold text-emerald-800">
            <CheckCircle2Icon className="size-6 shrink-0" aria-hidden="true" />
            <span>أنهيت جميع الأسئلة بنجاح</span>
          </div>
          <p className="text-base leading-relaxed text-[#334155]">
            يمكنك تجربة نسخة جديدة بأرقام مختلفة للتأكد من إتقانك للطريقة.
          </p>
          <button
            type="button"
            onClick={handleNewNumbers}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-[#111827] bg-white px-4 text-base font-bold text-[#111827] active:scale-[0.98]"
          >
            <RefreshCwIcon className="size-4" aria-hidden="true" />
            <span>أعطني أرقاماً جديدة</span>
          </button>
        </div>
      ) : (
        <>
          <h1
            data-testid="screen-question"
            className="text-lg leading-snug font-bold text-[#0F172A] sm:text-xl"
          >
            {q.prompt}
          </h1>

          {/* Answer input row (always LTR for physics equation consistency) */}
          <div
            data-testid="screen-choices"
            dir="ltr"
            className="flex items-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-3 py-2"
          >
            <label
              htmlFor="exam-answer-input"
              className="flex shrink-0 items-center gap-1.5 text-base font-semibold text-[#0F172A]"
            >
              <Formula tex={q.symbolTex} />
              <span>=</span>
            </label>
            <input
              id="exam-answer-input"
              inputMode="decimal"
              dir="ltr"
              value={input}
              onChange={(e) => {
                setInput(e.target.value)
                if (status !== "idle") setStatus("idle")
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCheck()
              }}
              placeholder="0,0"
              className="min-h-11 min-w-0 flex-1 rounded-lg border border-slate-300 px-3 text-base font-semibold text-[#0F172A] tabular-nums focus:border-[#111827] focus:outline-none"
            />
            <Formula
              tex={q.unitTex}
              className="shrink-0 text-base text-[#475569]"
            />
          </div>

          {feedback && (
            <div
              role="status"
              aria-live="polite"
              className={cn(
                "rounded-xl border px-3.5 py-2.5 text-base leading-relaxed",
                status === "correct"
                  ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                  : "border-amber-300 bg-amber-50 text-amber-950"
              )}
            >
              {feedback}
            </div>
          )}
        </>
      )}
    </FocusScreenShell>
  )
}
