import { RefreshCwIcon, RotateCcwIcon } from "lucide-react"
import { useMemo, useState, useSyncExternalStore } from "react"

import { PatternPlayer } from "@/components/pattern/PatternPlayer"
import { ExamPlot } from "@/components/primitives/ExamPlot"
import { FallStage } from "@/components/primitives/FallStage"
import { Formula } from "@/components/primitives/Formula"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DirectionProvider } from "@/components/ui/direction"
import type { SceneRef } from "@/engine/diagnose"
import { generateE10, nextRandomSeed } from "@/engine/generate/e10"
import { F2 } from "@/engine/patterns/f2"
import { F9 } from "@/engine/patterns/f9"
import type { PatternMode, Step } from "@/engine/patterns/types"
import { formatNumber } from "@/engine/units"
import { cn } from "@/lib/utils"
import {
  getMasteryLevel,
  MASTERY_LABELS_AR,
  savePatternAttempt,
  useProgress,
} from "@/stores/progress"

const PATTERNS = { F2, F9 } as const
type PatternId = keyof typeof PATTERNS

function readSeedFromHash(): number {
  if (typeof window === "undefined") return 0
  const match = window.location.hash.match(/seed=(\d+)/)
  return match ? Number(match[1]) : 0
}

function subscribeHash(callback: () => void) {
  window.addEventListener("hashchange", callback)
  return () => window.removeEventListener("hashchange", callback)
}

function getHashSeedSnapshot(): number {
  return readSeedFromHash()
}

function getHashSeedServerSnapshot(): number {
  return 0
}

export function E10Workbench() {
  const progress = useProgress()
  const hashSeed = useSyncExternalStore(
    subscribeHash,
    getHashSeedSnapshot,
    getHashSeedServerSnapshot
  )
  const [seedOverride, setSeedOverride] = useState<number | null>(null)
  const seed = seedOverride ?? hashSeed
  const [patternId, setPatternId] = useState<PatternId>("F2")
  const [mode, setMode] = useState<PatternMode>("watch")
  const [kOverride, setKOverride] = useState<number | null>(null)
  const [highlights, setHighlights] = useState<SceneRef[]>(["system-body"])
  const [simTime, setSimTime] = useState<number>(0)
  const [runKey, setRunKey] = useState<number>(0)

  const baseVariant = useMemo(() => generateE10(seed), [seed])
  const activeParams = useMemo(
    () =>
      kOverride === null
        ? baseVariant.params
        : { ...baseVariant.params, k: kOverride },
    [baseVariant.params, kOverride]
  )
  const activeVariant = useMemo(
    () =>
      kOverride === null
        ? baseVariant
        : {
            ...baseVariant,
            params: activeParams,
          },
    [baseVariant, kOverride, activeParams]
  )

  const pattern = PATTERNS[patternId]
  const level = getMasteryLevel(progress, patternId)

  function handleNewSeed() {
    const next = nextRandomSeed(seed)
    setSeedOverride(next)
    setKOverride(null)
    setSimTime(0)
    setRunKey((k) => k + 1)
    if (typeof window !== "undefined") {
      window.location.hash = `seed=${next}`
    }
  }

  function handleResetCanonical() {
    setSeedOverride(0)
    setKOverride(null)
    setSimTime(0)
    setRunKey((k) => k + 1)
    if (typeof window !== "undefined") {
      window.location.hash = ""
    }
  }

  function handleStepChange(_index: number, step: Step) {
    if (step.kind === "place-forces" || step.kind === "project") {
      setSimTime(baseVariant.derived.tau.value * 0.8)
    } else if (step.kind === "read-graph" || step.kind === "compute") {
      setSimTime(baseVariant.derived.tau.value * 5)
    } else {
      setSimTime(0.4)
    }
  }

  function handleModeChange(next: PatternMode) {
    setMode(next)
    setRunKey((k) => k + 1)
  }

  function handlePatternChange(next: PatternId) {
    setPatternId(next)
    setHighlights(next === "F9" ? ["graph-intercept"] : ["system-body"])
    setRunKey((k) => k + 1)
  }

  return (
    <DirectionProvider direction="rtl">
      <div className="flex flex-col gap-6">
        {/* Top control bar */}
        <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(["F2", "F9"] as const).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => handlePatternChange(id)}
                  className={cn(
                    "min-h-11 rounded-md border px-4 text-sm font-semibold active:scale-[0.97]",
                    patternId === id
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground hover:bg-accent"
                  )}
                >
                  {id}: {PATTERNS[id].titleAr}
                </button>
              ))}
            </div>

            <Badge
              variant="secondary"
              data-testid="mastery-badge"
              className="rounded-sm px-2.5 py-1 text-xs font-semibold"
            >
              الإتقان ({patternId}): {MASTERY_LABELS_AR[level]}
            </Badge>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
            <div
              className="flex flex-wrap items-center gap-2"
              role="tablist"
              aria-label="وضع التدريب"
            >
              {(
                [
                  { id: "watch", label: "شاهد" },
                  { id: "faded", label: "موجّه" },
                  { id: "solve", label: "حلّ بنفسك" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={mode === tab.id}
                  onClick={() => handleModeChange(tab.id)}
                  className={cn(
                    "min-h-11 rounded-md border px-4 text-sm font-medium active:scale-[0.97]",
                    mode === tab.id
                      ? "border-primary bg-indigo-50 text-primary dark:bg-indigo-950 dark:text-indigo-200"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleNewSeed}
                className="min-h-11 gap-2 rounded-md px-3.5 active:scale-[0.97]"
              >
                <RefreshCwIcon className="size-4" aria-hidden="true" />
                <span>أعطني أرقاماً جديدة</span>
              </Button>
              {seed !== 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleResetCanonical}
                  className="min-h-11 gap-1.5 rounded-md px-3"
                >
                  <RotateCcwIcon className="size-4" aria-hidden="true" />
                  <span>قيم E10 الأصلية</span>
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Dynamic problem statement fed by single params source of truth */}
        <section className="rounded-lg border border-border bg-muted p-4 text-sm leading-relaxed text-foreground">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>بكالوريا 2009 · علوم تجريبية (E10)</span>
            <span className="tabular-nums">
              {seed === 0 ? "النسخة الأصلية" : `نسخة #${seed}`}
            </span>
          </div>
          <p>
            يسقط مظلي كتلته مع تجهيزه{" "}
            <Formula
              tex={`m = ${formatNumber(baseVariant.params.m)}\\,\\mathrm{kg}`}
            />{" "}
            سقوطاً شاقولياً دون سرعة ابتدائية في مرجع سطحي أرضي، وتُهمل دافعة
            أرخميدس. تُنمذج مقاومة الهواء بـ <Formula tex={"f = k\\,v"} /> حيث{" "}
            <Formula
              tex={`k = ${formatNumber(baseVariant.params.k)}\\,\\mathrm{kg/s}`}
            />{" "}
            و{" "}
            <Formula
              tex={`g = ${formatNumber(baseVariant.params.g)}\\,\\mathrm{m/s^2}`}
            />
            .
          </p>
        </section>

        {/* Main 2-column layout on desktop (sticky plot/stage), stacked at 360px */}
        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div
            data-testid="sticky-visual-column"
            className="flex flex-col gap-4 lg:sticky lg:top-20 lg:col-span-5 lg:max-h-[calc(100dvh-6rem)] lg:self-start lg:overflow-y-auto"
          >
            <FallStage
              params={activeParams}
              t={simTime}
              highlights={highlights}
            />
            <ExamPlot
              params={activeParams}
              ghostParams={kOverride !== null ? baseVariant.params : null}
              graph={baseVariant.graph}
              highlights={highlights}
            />

            {/* Single inline scrubber for k with ghost curve comparison */}
            <div className="flex flex-col gap-2 rounded-md border border-border bg-card p-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label
                  htmlFor="k-scrubber"
                  className="font-medium text-foreground"
                >
                  جرّب تغيير <Formula tex="k" /> لمشاهدة ميل البيان:
                </label>
                <span
                  dir="ltr"
                  className="inline-block font-semibold text-primary tabular-nums"
                >
                  {formatNumber(activeParams.k)} kg/s
                </span>
              </div>
              <input
                id="k-scrubber"
                type="range"
                min={Math.max(20, Math.round(baseVariant.params.k * 0.5))}
                max={Math.round(baseVariant.params.k * 1.6)}
                step={2}
                value={activeParams.k}
                onChange={(e) => setKOverride(Number(e.target.value))}
                className="h-9 w-full accent-primary"
              />
              {kOverride !== null && (
                <button
                  type="button"
                  onClick={() => setKOverride(null)}
                  className="self-start text-xs font-medium text-primary underline underline-offset-4"
                >
                  إرجاع k الأصلي (
                  <span dir="ltr" className="inline-block">
                    {formatNumber(baseVariant.params.k)} kg/s
                  </span>
                  )
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <PatternPlayer
              key={`${patternId}-${mode}-${seed}-${runKey}`}
              pattern={pattern}
              variant={activeVariant}
              mode={mode}
              fadedCount={patternId === "F2" ? 3 : 2}
              onHighlightChange={setHighlights}
              onStepIndexChange={handleStepChange}
              onComplete={({ solved, hintsUsed, firstMistakeId }) => {
                savePatternAttempt(patternId, {
                  mode,
                  solved,
                  hintsUsed,
                  mistakeId: firstMistakeId,
                })
              }}
            />
          </div>
        </div>
      </div>
    </DirectionProvider>
  )
}
