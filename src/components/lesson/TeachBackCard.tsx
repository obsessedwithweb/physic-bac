import {
  CheckCircle2Icon,
  RotateCcwIcon,
  SparklesIcon,
  UserRoundIcon,
} from "lucide-react"
import { useState } from "react"

import type { OrbitTeachSpec } from "@/engine/teach/orbits"
import { cn } from "@/lib/utils"
import { markTeachCompleted } from "@/stores/progress"

interface TeachBackCardProps {
  spec: OrbitTeachSpec
  /** True once the engine confirms the student proved it in the live OrbitLabScene */
  proofPassed: boolean
  onStepChange?: (step: 1 | 2 | 3) => void
  onComplete?: () => void
}

/**
 * «علّمه» — 3-step engine-checked misconception challenge:
 * 1) Spot the error in a classmate's statement
 * 2) Prove it in the live OrbitLabScene
 * 3) Build the correct explanation from ordered sentence tiles
 */
export function TeachBackCard({
  spec,
  proofPassed,
  onStepChange,
  onComplete,
}: TeachBackCardProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [spotId, setSpotId] = useState<string | null>(null)
  const [spotChecked, setSpotChecked] = useState(false)
  const [pickedTileIds, setPickedTileIds] = useState<string[]>([])
  const [tilesStatus, setTilesStatus] = useState<"idle" | "wrong" | "done">(
    "idle"
  )

  const spotChoice = spec.spotChoices.find((c) => c.id === spotId) ?? null
  const remainingTiles = spec.sentenceTiles.filter(
    (t) => !pickedTileIds.includes(t.id)
  )

  function goStep(next: 1 | 2 | 3) {
    setStep(next)
    onStepChange?.(next)
  }

  function handleCheckSpot() {
    if (!spotChoice) return
    setSpotChecked(true)
    if (spotChoice.correct) {
      goStep(2)
    }
  }

  function handleCheckTiles() {
    if (pickedTileIds.length !== spec.correctOrder.length) return
    const exact = spec.correctOrder.every(
      (id, idx) => pickedTileIds[idx] === id
    )
    if (exact) {
      setTilesStatus("done")
      markTeachCompleted(spec.id)
      onComplete?.()
    } else {
      setTilesStatus("wrong")
    }
  }

  return (
    <div
      data-testid="teach-back-card"
      className="flex flex-col gap-2.5 rounded-2xl border border-indigo-200 bg-white p-3.5 text-base"
    >
      {/* Classmate claim header */}
      <div className="flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2.5">
        <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-teal-600 text-white">
          <UserRoundIcon className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-teal-900">
            يقول زميلك {spec.classmateName}:
          </p>
          <p className="leading-snug font-bold text-[#0F172A]">
            «{spec.claimAr}»
          </p>
        </div>
      </div>

      {/* Step progress dots */}
      <div className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-[#475569]">
        {[
          { n: 1, label: "1. الخطأ" },
          { n: 2, label: "2. الإثبات" },
          { n: 3, label: "3. التفسير" },
        ].map((item) => {
          const active = step === item.n
          const done = step > item.n || (item.n === 3 && tilesStatus === "done")
          return (
            <span
              key={item.n}
              className={cn(
                "rounded-full px-2.5 py-0.5",
                done
                  ? "bg-emerald-100 text-emerald-900"
                  : active
                    ? "bg-indigo-100 text-[#312E81]"
                    : "bg-slate-100 text-[#64748B]"
              )}
            >
              {item.label}
            </span>
          )
        })}
      </div>

      {/* Step 1: Spot the error */}
      {step === 1 && (
        <div className="flex flex-col gap-2">
          <p className="font-bold text-[#0F172A]">{spec.spotPromptAr}</p>
          <div
            className="flex flex-col gap-1.5"
            role="radiogroup"
            aria-label={spec.spotPromptAr}
          >
            {spec.spotChoices.map((ch) => {
              const active = spotId === ch.id
              const bad = spotChecked && active && !ch.correct
              return (
                <button
                  key={ch.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setSpotId(ch.id)
                    setSpotChecked(false)
                  }}
                  className={cn(
                    "min-h-11 rounded-xl border-2 px-3 py-2 text-start text-base font-semibold transition-transform active:scale-[0.98]",
                    bad
                      ? "border-amber-500 bg-amber-50 text-amber-950"
                      : active
                        ? "border-[#4338CA] bg-indigo-50 text-[#0F172A]"
                        : "border-slate-200 bg-white text-[#0F172A]"
                  )}
                >
                  {ch.label}
                </button>
              )
            })}
          </div>
          {spotChecked && spotChoice && !spotChoice.correct && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-base text-amber-950">
              {spotChoice.feedback}
            </p>
          )}
          <button
            type="button"
            disabled={!spotChoice}
            onClick={handleCheckSpot}
            className={cn(
              "min-h-11 rounded-xl border-b-4 px-4 text-base font-bold text-white",
              spotChoice
                ? "border-[#312E81] bg-[#4338CA]"
                : "cursor-not-allowed border-slate-300 bg-slate-300 text-slate-600"
            )}
          >
            تحقّق من الخطأ
          </button>
        </div>
      )}

      {/* Step 2: Prove it in the live scene */}
      {step === 2 && (
        <div className="flex flex-col gap-2">
          <div
            data-testid="teach-proof-status"
            className={cn(
              "rounded-xl border px-3 py-2.5 text-base leading-snug font-semibold",
              proofPassed
                ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                : "border-amber-300 bg-amber-50 text-amber-950"
            )}
          >
            {proofPassed ? spec.proofSuccessAr : spec.proofInstructionAr}
          </div>
          <button
            type="button"
            disabled={!proofPassed}
            onClick={() => goStep(3)}
            className={cn(
              "min-h-11 rounded-xl border-b-4 px-4 text-base font-bold text-white",
              proofPassed
                ? "border-emerald-800 bg-emerald-600"
                : "cursor-not-allowed border-slate-300 bg-slate-300 text-slate-600"
            )}
          >
            {proofPassed
              ? "ممتاز! انتقل لبناء التفسير"
              : "نفّذ الإثبات في المشهد أعلاه"}
          </button>
        </div>
      )}

      {/* Step 3: Build the explanation from tiles */}
      {step === 3 && (
        <div className="flex flex-col gap-2">
          <p className="font-bold text-[#0F172A]">{spec.tilesPromptAr}</p>

          {/* Assembled sentence */}
          <div className="flex min-h-14 flex-wrap items-center gap-1.5 rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/50 p-2">
            {pickedTileIds.length === 0 ? (
              <span className="text-sm text-[#64748B]">
                اضغط على العبارات بالترتيب الصحيح...
              </span>
            ) : (
              pickedTileIds.map((id, idx) => {
                const tile = spec.sentenceTiles.find((t) => t.id === id)
                if (!tile) return null
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      if (tilesStatus === "done") return
                      setPickedTileIds((prev) => prev.filter((x) => x !== id))
                      setTilesStatus("idle")
                    }}
                    className="rounded-lg bg-[#4338CA] px-2.5 py-1.5 text-sm font-bold text-white"
                  >
                    {idx + 1}. {tile.text}
                  </button>
                )
              })
            )}
          </div>

          {/* Available tiles */}
          {remainingTiles.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {remainingTiles.map((tile) => (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => {
                    setPickedTileIds((prev) => [...prev, tile.id])
                    setTilesStatus("idle")
                  }}
                  className="min-h-10 rounded-lg border-2 border-slate-200 bg-white px-3 py-1.5 text-start text-sm font-bold text-[#0F172A] hover:border-[#4338CA]"
                >
                  {tile.text}
                </button>
              ))}
            </div>
          )}

          {tilesStatus === "wrong" && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-950">
              <span>الترتيب غير دقيق، حاول مرة أخرى.</span>
              <button
                type="button"
                onClick={() => {
                  setPickedTileIds([])
                  setTilesStatus("idle")
                }}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-amber-900"
              >
                <RotateCcwIcon className="size-3.5" aria-hidden="true" />
                إعادة
              </button>
            </div>
          )}

          {tilesStatus === "done" ? (
            <div
              data-testid="teach-completed-banner"
              className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2.5 text-base font-bold text-emerald-950"
            >
              <SparklesIcon
                className="size-5 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <span>{spec.finalFeedbackAr}</span>
            </div>
          ) : (
            <button
              type="button"
              disabled={pickedTileIds.length !== spec.correctOrder.length}
              onClick={handleCheckTiles}
              className={cn(
                "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-b-4 px-4 text-base font-bold text-white",
                pickedTileIds.length === spec.correctOrder.length
                  ? "border-[#312E81] bg-[#4338CA]"
                  : "cursor-not-allowed border-slate-300 bg-slate-300 text-slate-600"
              )}
            >
              <CheckCircle2Icon className="size-4" aria-hidden="true" />
              <span>تحقّق من التفسير</span>
            </button>
          )}
        </div>
      )}
    </div>
  )
}
