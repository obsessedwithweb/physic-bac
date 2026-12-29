import {
  CheckCircle2Icon,
  ChevronDownIcon,
  ChevronUpIcon,
  MinusIcon,
  PlusIcon,
  RefreshCwIcon,
} from "lucide-react"
import { useMemo, useState } from "react"

import { AVPlotSvg, GraphWorkshopSvg } from "@/components/lesson/LessonFigures"
import { HintLadder } from "@/components/pattern/HintLadder"
import { Formula } from "@/components/primitives/Formula"
import { FocusScreenShell } from "@/components/shell/FocusScreenShell"
import { diagnoseValue, E10_MISTAKE_RULES, type MistakeRule } from "@/engine/diagnose"
import { generateE10 } from "@/engine/generate/e10"
import { generateE13 } from "@/engine/generate/e13"
import { generateE54 } from "@/engine/generate/e54"
import { generateE58 } from "@/engine/generate/e58"
import { generateE06, generateE14, generateE21, generateE32 } from "@/engine/generate/wave2"
import { generateE25, generateE29, generateE39, generateE56 } from "@/engine/generate/wave3"
import { isWithinBand } from "@/engine/measure/graph"
import { VerticalMotion } from "@/engine/physics/vertical-motion"
import { formatNumber, parseNumber } from "@/engine/units"
import type { ExamQuestionSpec, VerticalFallExamSpec } from "@/lib/exams"
import { cn } from "@/lib/utils"
import { markExamCompleted, savePatternAttempt } from "@/stores/progress"

const METRIC_TO_PATTERN: Record<ExamQuestionSpec["metric"], string> = {
  a0: "F4",
  v_lim: "F3",
  k: "F6",
  tau: "F5",
  Pi: "F1",
}

function buildFourHints(
  q: ExamQuestionSpec,
  expected: number,
  decimals: number
): [string, string, string, string] {
  const answer = formatNumber(expected, decimals)
  switch (q.metric) {
    case "a0":
      return [
        "انظر إلى بداية الحركة عندما تكون السرعة معدومة.",
        "التسارع الابتدائي يساوي محصلة القوى في البداية مقسومة على الكتلة.",
        q.hintAr,
        `القيمة المتوقعة: ${answer}`,
      ]
    case "v_lim":
      return [
        "ابحث عن موضع استقرار السرعة وانعدام التسارع.",
        "في النظام الدائم يصبح التسارع معدوماً وتبلغ السرعة حدّها الأقصى.",
        q.hintAr,
        `القيمة المتوقعة: ${answer}`,
      ]
    case "k":
      return [
        "استعمل معطيات النظام الدائم أو الزمن المميز.",
        "تساوى القوى في النظام الدائم يعزَل منه معامل الاحتكاك.",
        q.hintAr,
        `القيمة المتوقعة: ${answer}`,
      ]
    case "tau":
      return [
        "ارسم المماس عند اللحظة صفر والخط المقارب للسرعة الحدية.",
        "فاصلة تقاطع المماس مع المستقيم المقارب تعطيك الزمن المميز.",
        q.hintAr,
        `القيمة المتوقعة: ${answer}`,
      ]
    case "Pi":
      return [
        "راجع معطيات حجم الجسم والكتلة الحجمية للمائع أو النظام الدائم.",
        "دافعة أرخميدس تعادل ثقل المائع المزاح وتتجه دائماً نحو الأعلى.",
        q.hintAr,
        `القيمة المتوقعة: ${answer}`,
      ]
  }
}

interface ExamRunnerProps {
  spec: VerticalFallExamSpec
}

function generateBySpec(id: VerticalFallExamSpec["generatorId"], seed: number) {
  switch (id) {
    case "e10": {
      const v = generateE10(seed)
      return { params: v.params, derived: v.derived, graph: v.graph, tMax: 6 }
    }
    case "e13": {
      const v = generateE13(seed)
      return { params: v.params, derived: v.derived, graph: v.graph, tMax: v.tMax }
    }
    case "e54": {
      const v = generateE54(seed)
      return { params: v.params, derived: v.derived, graph: v.graph, tMax: v.tMax }
    }
    case "e58": {
      const v = generateE58(seed)
      return { params: v.params, derived: v.derived, graph: v.graph, tMax: v.tMax }
    }
    case "e06": {
      const v = generateE06(seed)
      return { params: v.params, derived: v.derived, graph: v.graph, tMax: v.tMax }
    }
    case "e14": {
      const v = generateE14(seed)
      return { params: v.params, derived: v.derived, graph: v.graph, tMax: v.tMax }
    }
    case "e21": {
      const v = generateE21(seed)
      return { params: v.params, derived: v.derived, graph: v.graph, tMax: v.tMax }
    }
    case "e32": {
      const v = generateE32(seed)
      return { params: v.params, derived: v.derived, graph: v.graph, tMax: v.tMax }
    }
    case "e25": {
      const v = generateE25(seed)
      return { params: v.params, derived: v.derived, graph: v.graph, tMax: v.tMax }
    }
    case "e29": {
      const v = generateE29(seed)
      return { params: v.params, derived: v.derived, graph: v.graph, tMax: v.tMax }
    }
    case "e39": {
      const v = generateE39(seed)
      return { params: v.params, derived: v.derived, graph: v.graph, tMax: v.tMax }
    }
    case "e56": {
      const v = generateE56(seed)
      return { params: v.params, derived: v.derived, graph: v.graph, tMax: v.tMax }
    }
  }
}

export function ExamRunner({ spec }: ExamRunnerProps) {
  const [seed, setSeed] = useState<number>(0)
  const [qIndex, setQIndex] = useState<number>(0)
  const [statementOpen, setStatementOpen] = useState<boolean>(false)
  const [input, setInput] = useState<string>("")
  const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle")
  const [feedback, setFeedback] = useState<string>("")
  const [finished, setFinished] = useState<boolean>(false)
  const [revealedHints, setRevealedHints] = useState<number>(0)

  const variant = useMemo(() => generateBySpec(spec.generatorId, seed), [spec.generatorId, seed])
  const derived = useMemo(() => VerticalMotion.derive(variant.params), [variant.params])
  const q = spec.questions[qIndex]

  const expected = useMemo(() => {
    switch (q.metric) {
      case "a0":
        return derived.a0.value
      case "v_lim":
        return derived.v_lim.value
      case "k":
        return variant.params.k
      case "Pi":
        return derived.Pi.value
      case "tau":
        return derived.tau.value
    }
  }, [q.metric, derived, variant.params.k])

  const tolerance = Math.max(q.absTolFloor, Math.abs(expected) * q.relTol)
  const needsSciInput = Math.abs(expected) > 0 && (Math.abs(expected) < 0.01 || Math.abs(expected) >= 1e4)
  const stepSize = useMemo(() => {
    const abs = Math.abs(expected)
    if (!Number.isFinite(abs) || abs === 0) return 0.1
    const exp = Math.floor(Math.log10(abs))
    return 10 ** Math.max(-6, exp - 1)
  }, [expected])

  function adjustInput(delta: number) {
    const current = parseNumber(input) ?? 0
    const next = Number((current + delta).toPrecision(5))
    const formatted =
      Math.abs(next) > 0 && Math.abs(next) < 1e-3
        ? next.toExponential(2).replace(".", ",").replace("e", "×10^")
        : String(next).replace(".", ",")
    setInput(formatted)
    if (status !== "idle") setStatus("idle")
  }

  function insertSciNotation() {
    const trimmed = input.trim()
    if (!trimmed) {
      setInput("1×10^-4")
    } else if (!/[eE×x*]/.test(trimmed)) {
      const exp = Math.floor(Math.log10(Math.max(1e-9, Math.abs(expected))))
      setInput(`${trimmed}×10^${exp}`)
    }
    if (status !== "idle") setStatus("idle")
  }

  function getMistakeRules(): MistakeRule[] {
    const rules: MistakeRule[] = []
    if (q.metric === "v_lim") {
      if (spec.plotKind === "av") rules.push(E10_MISTAKE_RULES.swappedInterceptAndVlForVl())
      if (spec.plotKind === "vt") rules.push(E10_MISTAKE_RULES.readLastPointNotAsymptote())
      if (variant.params.buoyancy === "on") rules.push(E10_MISTAKE_RULES.forgotBuoyancyForVl())
    }
    if (q.metric === "a0" && variant.params.buoyancy === "on") {
      rules.push(E10_MISTAKE_RULES.forgotBuoyancyForA0())
    }
    if (q.metric === "k" && variant.params.buoyancy === "on") {
      rules.push(E10_MISTAKE_RULES.forgotBuoyancyForK())
    }
    return rules
  }

  function handleCheck() {
    if (finished) {
      window.location.href = "/mechanics/"
      return
    }
    if (status === "correct") {
      if (qIndex < spec.questions.length - 1) {
        setQIndex((i) => i + 1)
        setInput("")
        setStatus("idle")
        setFeedback("")
        setRevealedHints(0)
      } else {
        markExamCompleted(spec.slug)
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
    const patternId = METRIC_TO_PATTERN[q.metric]
    if (isWithinBand(parsed, expected, tolerance)) {
      savePatternAttempt(patternId, {
        mode: "solve",
        solved: true,
        hintsUsed: revealedHints,
      })
      setStatus("correct")
      setFeedback(`إجابة صحيحة: ${formatNumber(expected, q.decimals ?? 3)}.`)
    } else {
      const diag = diagnoseValue(parsed, getMistakeRules(), variant.params)
      savePatternAttempt(patternId, {
        mode: "solve",
        solved: false,
        hintsUsed: revealedHints,
        mistakeId: diag?.id,
      })
      setStatus("wrong")
      setFeedback(diag ? diag.feedbackAr : q.hintAr)
    }
  }

  function handleNewNumbers() {
    setSeed((s) => s + 1)
    setQIndex(0)
    setInput("")
    setStatus("idle")
    setFeedback("")
    setRevealedHints(0)
    setFinished(false)
  }

  const ctaLabel = finished
    ? "العودة إلى المسار"
    : status === "correct"
      ? qIndex < spec.questions.length - 1
        ? "السؤال التالي"
        : "إنهاء التمرين"
      : "تحقّق من الإجابة"

  const figure =
    spec.plotKind === "av" ? (
      <AVPlotSvg k={variant.params.k} seed={seed} />
    ) : (
      <GraphWorkshopSvg
        params={variant.params}
        tMax={variant.tMax}
        showTangent={Boolean(spec.showTauTool)}
        showAsymptote={true}
        showTau={Boolean(spec.showTauTool)}
        xMajorStep={variant.graph.xMajorStep}
        yMajorStep={variant.graph.yMajorStep}
      />
    )

  return (
    <FocusScreenShell
      variant="exam"
      closeHref="/mechanics/"
      headerLabel={spec.headerLabel}
      step={finished ? spec.questions.length : qIndex + 1}
      totalSteps={spec.questions.length}
      figure={figure}
      action={
        <button
          type="button"
          data-testid="primary-cta"
          onClick={handleCheck}
          className="min-h-12 w-full rounded-xl border-2 border-[#111827] bg-[#111827] px-5 text-base font-bold text-white shadow-[0_3px_0_#111827] transition-transform duration-100 active:translate-y-[2px] active:shadow-[0_1px_0_#111827] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827]"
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
            <Formula tex={`m = ${formatNumber(variant.params.m, 4)}\\,\\mathrm{kg}`} />
            <span aria-hidden="true">·</span>
            <Formula tex={`g = ${formatNumber(variant.params.g, 3)}\\,\\mathrm{m/s^2}`} />
          </span>
          {statementOpen ? (
            <ChevronUpIcon className="size-5 shrink-0 text-slate-600" aria-hidden="true" />
          ) : (
            <ChevronDownIcon className="size-5 shrink-0 text-slate-600" aria-hidden="true" />
          )}
        </button>
        {statementOpen && (
          <p className="border-t border-slate-200 px-3.5 py-2.5 text-base leading-relaxed text-[#334155]">
            {spec.statementBodyAr}
            {variant.params.buoyancy === "on" &&
              !spec.questions.some((item) => item.metric === "Pi") && (
                <>
                  {" "}
                  (<Formula tex={`\\Pi = ${formatNumber(derived.Pi.value, 4)}\\,\\mathrm{N}`} />)
                </>
              )}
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
            className="text-lg font-bold leading-snug text-[#0F172A] sm:text-xl"
          >
            {q.promptAr}
          </h1>

          {/* Answer input row (always LTR for physics equation consistency) */}
          <div className="flex flex-col gap-2">
            <div
              data-testid="screen-choices"
              dir="ltr"
              className="flex items-center gap-1.5 rounded-xl border-2 border-slate-300 bg-white px-2.5 py-1.5"
            >
              <label
                htmlFor="exam-answer-input"
                className="flex shrink-0 items-center gap-1 text-base font-semibold text-[#0F172A]"
              >
                <Formula tex={q.symbolTex} />
                <span>=</span>
              </label>
              <button
                type="button"
                aria-label="إنقاص القيمة"
                onClick={() => adjustInput(-stepSize)}
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-[#0F172A] active:scale-95"
              >
                <MinusIcon className="size-4" aria-hidden="true" />
              </button>
              <input
                id="exam-answer-input"
                inputMode={needsSciInput ? "text" : "decimal"}
                dir="ltr"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value)
                  if (status !== "idle") setStatus("idle")
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCheck()
                }}
                placeholder={needsSciInput ? "2,04×10^-4" : "0,0"}
                className="min-h-10 min-w-0 flex-1 rounded-lg border border-slate-300 px-2.5 text-center text-base font-semibold text-[#0F172A] tabular-nums focus:border-[#111827] focus:outline-none"
              />
              <button
                type="button"
                aria-label="زيادة القيمة"
                onClick={() => adjustInput(stepSize)}
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-[#0F172A] active:scale-95"
              >
                <PlusIcon className="size-4" aria-hidden="true" />
              </button>
              <Formula tex={q.unitTex} className="shrink-0 text-base text-[#475569]" />
            </div>

            {needsSciInput && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="insert-sci-btn"
                  onClick={insertSciNotation}
                  className="inline-flex min-h-9 items-center rounded-lg border border-indigo-200 bg-indigo-50 px-3 text-base font-semibold text-[#312E81] active:scale-95"
                >
                  <Formula tex="\times 10^{n}" />
                </button>
                <span className="text-base text-[#475569]">
                  يقبل صيغة <Formula tex="2{,}04\times 10^{-4}" /> أو <span dir="ltr">e-4</span>
                </span>
              </div>
            )}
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

          <HintLadder
            hints={buildFourHints(q, expected, q.decimals ?? 3)}
            revealedCount={revealedHints}
            onRevealNext={() => setRevealedHints((c) => Math.min(4, c + 1))}
            disabled={status === "correct"}
          />
        </>
      )}
    </FocusScreenShell>
  )
}
