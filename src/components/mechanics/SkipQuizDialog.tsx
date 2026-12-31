import { CheckCircle2Icon, FastForwardIcon, XIcon } from "lucide-react"
import { useState } from "react"

import { ALL_LESSON_SLUGS } from "@/lib/mechanics-path"
import { cn } from "@/lib/utils"
import { markLessonCompleted } from "@/stores/progress"

interface SkipQuestion {
  prompt: string
  options: Array<{ id: string; label: string; correct: boolean }>
}

const SKIP_QUESTIONS: SkipQuestion[] = [
  {
    prompt: "ماذا يحدث للتسارع في النظام الدائم أثناء السقوط الشاقولي؟",
    options: [
      { id: "a", label: "يساوي الجاذبية", correct: false },
      { id: "b", label: "ينعدم ويساوي الصفر", correct: true },
      { id: "c", label: "يتزايد بانتظام", correct: false },
    ],
  },
  {
    prompt: "عند لحظة الانطلاق من السكون في مائع، ما القوى المؤثرة؟",
    options: [
      { id: "a", label: "الثقل ودافعة أرخميدس فقط", correct: true },
      { id: "b", label: "الثقل والدافعة والاحتكاك", correct: false },
      { id: "c", label: "الاحتكاك فقط", correct: false },
    ],
  },
  {
    prompt: "أين يقطع المماس عند اللحظة صفر خط السرعة الحدية؟",
    options: [
      { id: "a", label: "عند خمسة أضعاف الزمن المميز", correct: false },
      { id: "b", label: "عند اللحظة صفر", correct: false },
      { id: "c", label: "عند الزمن المميز", correct: true },
    ],
  },
]

interface SkipQuizDialogProps {
  open: boolean
  onClose: () => void
  onPassed: () => void
}

export function SkipQuizDialog({
  open,
  onClose,
  onPassed,
}: SkipQuizDialogProps) {
  const [step, setStep] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [result, setResult] = useState<"quiz" | "passed" | "retry">("quiz")

  if (!open) return null

  const current = SKIP_QUESTIONS[step]

  function resetAndClose() {
    setStep(0)
    setSelected(null)
    setScore(0)
    setResult("quiz")
    onClose()
  }

  function handleNext() {
    if (!selected) return
    const isCorrect = Boolean(
      current.options.find((o) => o.id === selected)?.correct
    )
    const nextScore = score + (isCorrect ? 1 : 0)

    if (step < SKIP_QUESTIONS.length - 1) {
      setScore(nextScore)
      setStep((s) => s + 1)
      setSelected(null)
    } else if (nextScore === SKIP_QUESTIONS.length) {
      for (const slug of ALL_LESSON_SLUGS) markLessonCompleted(slug)
      setScore(nextScore)
      setResult("passed")
    } else {
      setScore(nextScore)
      setResult("retry")
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="skip-quiz-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
    >
      <div className="flex w-full max-w-md flex-col gap-4 rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-xl">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FastForwardIcon
              className="size-5 text-primary"
              aria-hidden="true"
            />
            <h2
              id="skip-quiz-title"
              className="text-lg font-bold text-foreground"
            >
              اختبار سريع للتخطّي
            </h2>
          </div>
          <button
            type="button"
            aria-label="إغلاق"
            onClick={resetAndClose}
            className="inline-flex size-10 items-center justify-center rounded-xl border border-border text-muted-foreground"
          >
            <XIcon className="size-5" aria-hidden="true" />
          </button>
        </div>

        {result === "quiz" && (
          <>
            <p className="text-base font-semibold text-muted-foreground tabular-nums">
              السؤال {step + 1} من {SKIP_QUESTIONS.length}
            </p>
            <p className="text-base leading-snug font-bold text-foreground">
              {current.prompt}
            </p>
            <div role="radiogroup" className="flex flex-col gap-2">
              {current.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected === opt.id}
                  onClick={() => setSelected(opt.id)}
                  className={cn(
                    "min-h-12 rounded-xl border-2 px-4 text-start text-base font-semibold",
                    selected === opt.id
                      ? "border-[#4338CA] bg-indigo-50 text-[#0F172A] dark:bg-indigo-950 dark:text-indigo-100"
                      : "border-border bg-card text-foreground"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={!selected}
              onClick={handleNext}
              className={cn(
                "min-h-12 w-full rounded-2xl border-b-4 px-5 text-base font-bold text-white",
                selected
                  ? "border-[#312E81] bg-[#4338CA]"
                  : "cursor-not-allowed border-slate-300 bg-slate-300 text-slate-600"
              )}
            >
              {step < SKIP_QUESTIONS.length - 1
                ? "السؤال التالي"
                : "إظهار النتيجة"}
            </button>
          </>
        )}

        {result === "passed" && (
          <>
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-base font-bold text-emerald-900">
              <CheckCircle2Icon
                className="size-6 shrink-0"
                aria-hidden="true"
              />
              <span>
                أجبت بشكل صحيح على جميع الأسئلة. تم فتح التمارين مباشرة.
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                resetAndClose()
                onPassed()
              }}
              className="min-h-12 w-full rounded-2xl border-b-4 border-[#312E81] bg-[#4338CA] px-5 text-base font-bold text-white"
            >
              ابدأ التمارين التطبيقية
            </button>
          </>
        )}

        {result === "retry" && (
          <>
            <p className="text-base leading-relaxed text-muted-foreground">
              أصبت في {score} من {SKIP_QUESTIONS.length}. يُنصح بالمرور على
              الدروس التفاعلية لتثبيت الفكرة قبل التمارين.
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="min-h-12 w-full rounded-2xl border-b-4 border-[#312E81] bg-[#4338CA] px-5 text-base font-bold text-white"
            >
              العودة إلى المسار
            </button>
          </>
        )}
      </div>
    </div>
  )
}
