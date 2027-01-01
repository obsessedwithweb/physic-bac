import { BookmarkPlusIcon, ChevronDownIcon, EyeIcon, EyeOffIcon, Trash2Icon } from "lucide-react"
import { useState } from "react"

import {
  formatSimDuration,
  OUTCOME_META,
  type OrbitSavedRun,
} from "@/components/labs/orbits/orbit-lab-types"
import {
  BODIES,
  launchStateFromPolar,
  solveOrbitFromState,
} from "@/engine/physics/orbits"
import { formatPlainNumber } from "@/engine/units"
import { cn } from "@/lib/utils"

interface OrbitComparisonPanelProps {
  runs: OrbitSavedRun[]
  onSaveCurrent: () => void
  onToggleRunVisible: (id: string) => void
  onDeleteRun: (id: string) => void
  onClearAll: () => void
  maxRuns?: number
}

export function OrbitComparisonPanel({
  runs,
  onSaveCurrent,
  onToggleRunVisible,
  onDeleteRun,
  onClearAll,
  maxRuns = 5,
}: OrbitComparisonPanelProps) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div
      data-testid="orbit-comparison-panel"
      className="rounded-xl border border-slate-800 bg-slate-900/90 text-xs"
    >
      <div className="flex items-center justify-between gap-1 px-2.5 py-1.5">
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
          className="flex min-h-8 flex-1 items-center gap-1.5 font-bold text-slate-100"
        >
          <span>مقارنة التجارب ({runs.length})</span>
          <ChevronDownIcon
            className={cn("size-4 transition-transform", expanded && "rotate-180")}
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          data-testid="save-run-btn"
          disabled={runs.length >= maxRuns}
          onClick={() => {
            onSaveCurrent()
            setExpanded(true)
          }}
          className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-sky-400/50 bg-sky-500/20 px-2 text-xs font-bold text-sky-100 disabled:opacity-45"
        >
          <BookmarkPlusIcon className="size-3.5" aria-hidden="true" />
          <span>حفظ التجربة</span>
        </button>
      </div>

      {expanded && (
        <div className="flex flex-col gap-2 border-t border-slate-800 p-2.5">
          {runs.length === 0 ? (
            <p className="text-slate-400">
              احفظ تجربة لترى مسارها كأثر مقارن عند تغيير الكتلة أو الارتفاع أو السرعة.
            </p>
          ) : (
            <>
              <div className="flex flex-col gap-1.5">
                {runs.map((run) => {
                  const sim = solveOrbitFromState(
                    launchStateFromPolar({
                      centralBodyId: run.config.bodyId,
                      altitudeM: run.config.altitudeKm * 1000,
                      speedMps: run.config.launchSpeedKms * 1000,
                      directionDeg: run.config.launchDirectionDeg ?? 0,
                      prograde: run.config.prograde,
                      satelliteMassKg: run.config.satMassKg,
                    })
                  )
                  return (
                    <div
                      key={run.id}
                      className="flex flex-col gap-1 rounded-lg border border-slate-800 bg-slate-950/70 p-2 text-[11px]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-bold text-slate-100">
                          <span
                            className="size-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: run.color }}
                            aria-hidden="true"
                          />
                          <span>{run.label}</span>
                          <span className="text-[10px] font-normal text-slate-400">
                            · {BODIES[run.config.bodyId].nameAr} · {OUTCOME_META[sim.outcome].text}
                          </span>
                        </span>
                        <div className="inline-flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            aria-label={run.visible ? "إخفاء المسار" : "إظهار المسار"}
                            onClick={() => onToggleRunVisible(run.id)}
                            className="inline-flex size-6 items-center justify-center rounded border border-slate-700 bg-slate-800 text-slate-200"
                          >
                            {run.visible ? (
                              <EyeIcon className="size-3" aria-hidden="true" />
                            ) : (
                              <EyeOffIcon className="size-3" aria-hidden="true" />
                            )}
                          </button>
                          <button
                            type="button"
                            aria-label={`حذف ${run.label}`}
                            onClick={() => onDeleteRun(run.id)}
                            className="inline-flex size-6 items-center justify-center rounded border border-slate-700 bg-slate-800 text-rose-300"
                          >
                            <Trash2Icon className="size-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      <div
                        dir="ltr"
                        className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10.5px] text-slate-300 tabular-nums"
                      >
                        <span>h={Math.round(run.config.altitudeKm)}km</span>
                        <span>v₀={formatPlainNumber(run.config.launchSpeedKms, 3)}</span>
                        <span>m={Math.round(run.config.satMassKg)}kg</span>
                        <span>
                          e=
                          {Number.isFinite(sim.elements.eccentricity)
                            ? formatPlainNumber(sim.elements.eccentricity, 2)
                            : "—"}
                        </span>
                        <span>
                          T=
                          {sim.elements.periodS !== null
                            ? formatSimDuration(sim.elements.periodS)
                            : "—"}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
              <button
                type="button"
                onClick={onClearAll}
                className="self-end text-[11px] font-semibold text-rose-300 hover:underline"
              >
                مسح كل المقارنات
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
