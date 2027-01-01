import { CheckCircle2Icon, ChevronDownIcon, CompassIcon, XCircleIcon } from "lucide-react"
import { useState } from "react"

import { OUTCOME_META } from "@/components/labs/orbits/orbit-lab-types"
import type { OrbitOutcome } from "@/engine/physics/orbits"
import { cn } from "@/lib/utils"

interface OrbitPredictionPanelProps {
  guess: OrbitOutcome | null
  onSelectGuess: (outcome: OrbitOutcome) => void
  actualOutcome: OrbitOutcome
  explanationAr: string
  launched: boolean
  isStale: boolean
  /** Optional expanded physical reason */
  detailAr?: string
}

/**
 * Predict -> launch -> compare actual outcome learning loop.
 * Non-punitive: wrong predictions never cost progress or block retry.
 */
export function OrbitPredictionPanel({
  guess,
  onSelectGuess,
  actualOutcome,
  explanationAr,
  launched,
  isStale,
  detailAr,
}: OrbitPredictionPanelProps) {
  const [showWhy, setShowWhy] = useState(false)
  const matched = guess !== null && guess === actualOutcome

  return (
    <div
      data-testid="prediction-panel"
      className="flex shrink-0 flex-col gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/95 px-2.5 py-1.5 text-xs sm:text-sm"
    >
      {!launched ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 font-bold text-slate-200">
            <CompassIcon className="size-3.5 text-sky-400" aria-hidden="true" />
            <span>توقّع المسار:</span>
          </span>
          <div className="flex flex-wrap items-center gap-1" role="radiogroup" aria-label="توقّع المسار قبل الإطلاق">
            {(["impact", "circle", "ellipse", "escape"] as OrbitOutcome[]).map(
              (opt) => (
                <button
                  key={opt}
                  type="button"
                  role="radio"
                  aria-checked={guess === opt}
                  data-testid={`predict-${opt}`}
                  onClick={() => onSelectGuess(opt)}
                  className={cn(
                    "min-h-8 rounded-lg border px-2.5 py-0.5 text-xs font-bold transition-colors",
                    guess === opt
                      ? "border-sky-400 bg-sky-500/30 text-white"
                      : "border-slate-700 bg-slate-800 text-slate-300"
                  )}
                >
                  {OUTCOME_META[opt].text}
                </button>
              )
            )}
          </div>
          {isStale && (
            <span className="text-xs font-semibold text-amber-300">
              تغيّرت المعطيات — اختر توقّعاً جديداً.
            </span>
          )}
        </div>
      ) : guess !== null ? (
        <div
          data-testid="prediction-feedback"
          aria-live="polite"
          className={cn(
            "flex flex-col gap-1 rounded-lg border px-2.5 py-1.5",
            matched
              ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-100"
              : "border-amber-400/45 bg-amber-500/15 text-amber-100"
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 font-bold">
              {matched ? (
                <CheckCircle2Icon className="size-4 shrink-0 text-emerald-300" aria-hidden="true" />
              ) : (
                <XCircleIcon className="size-4 shrink-0 text-amber-300" aria-hidden="true" />
              )}
              <span>{matched ? "توقّعك صحيح" : "لم يطابق التوقّع"}</span>
              <span className="font-normal text-slate-200">
                — توقّعك: <strong>{OUTCOME_META[guess].text}</strong> · النتيجة:{" "}
                <strong>{OUTCOME_META[actualOutcome].text}</strong>
              </span>
            </div>
            {detailAr && (
              <button
                type="button"
                aria-expanded={showWhy}
                onClick={() => setShowWhy((v) => !v)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-600/60 bg-slate-900/60 px-2 py-0.5 text-xs font-semibold text-slate-100"
              >
                <span>لماذا؟</span>
                <ChevronDownIcon
                  className={cn("size-3 transition-transform", showWhy && "rotate-180")}
                  aria-hidden="true"
                />
              </button>
            )}
          </div>
          <p className="text-xs leading-snug text-slate-100">{explanationAr}</p>
          {showWhy && detailAr && (
            <p className="border-t border-slate-700/60 pt-1 text-xs text-slate-300">
              {detailAr}
            </p>
          )}
        </div>
      ) : (
        <div
          data-testid="prediction-feedback"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-200"
        >
          <span>
            النتيجة الفعلية:{" "}
            <strong className="text-sky-300">{OUTCOME_META[actualOutcome].text}</strong>{" "}
            — {explanationAr}
          </span>
        </div>
      )}
    </div>
  )
}
