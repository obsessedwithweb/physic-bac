import {
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  StepBackIcon,
  StepForwardIcon,
} from "lucide-react"

import {
  formatSimDuration,
  TIME_SPEEDS,
} from "@/components/labs/orbits/orbit-lab-types"
import type { OrbitEvent } from "@/engine/physics/orbits"
import { cn } from "@/lib/utils"

interface OrbitTimelineProps {
  running: boolean
  launched: boolean
  launchDisabled?: boolean
  simTimeS: number
  durationS: number
  stepSizeS: number
  speedMult: number
  events: OrbitEvent[]
  reducedMotion: boolean
  onTogglePlay: () => void
  onReset: () => void
  onSeekStart: () => void
  onSeek: (tS: number) => void
  onStep: (deltaS: number) => void
  onSpeedChange: (mult: number) => void
}

const EVENT_COLORS: Record<string, string> = {
  periapsis: "bg-emerald-400",
  apoapsis: "bg-amber-400",
  impact: "bg-rose-500",
  "period-complete": "bg-sky-400",
  "observation-limit": "bg-violet-400",
}

const EVENT_LABELS: Record<string, string> = {
  periapsis: "الحضيض",
  apoapsis: "الأوج",
  impact: "الاصطدام",
  "period-complete": "نهاية دورة",
  "observation-limit": "نهاية نافذة الرصد",
}

export function OrbitTimeline({
  running,
  launched,
  launchDisabled = false,
  simTimeS,
  durationS,
  stepSizeS,
  speedMult,
  events,
  reducedMotion,
  onTogglePlay,
  onReset,
  onSeekStart,
  onSeek,
  onStep,
  onSpeedChange,
}: OrbitTimelineProps) {
  const safeDuration = Number.isFinite(durationS) && durationS > 0 ? durationS : 1
  const clampedTime = Math.max(0, Math.min(safeDuration, simTimeS))

  return (
    <div
      data-testid="orbit-timeline"
      className="flex flex-col gap-1 rounded-2xl border border-slate-700/80 bg-slate-900/95 px-2 py-1.5 text-slate-100"
    >
      {/* Top row: play/pause, step, reset, speed multiplier */}
      <div className="flex items-center justify-between gap-1 overflow-x-auto">
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            data-testid="orbit-launch-btn"
            disabled={launchDisabled}
            onClick={onTogglePlay}
            className={cn(
              "inline-flex min-h-8 items-center gap-1 rounded-xl px-2.5 text-xs font-bold text-white transition-transform active:scale-95 sm:min-h-9 sm:px-3 sm:text-sm",
              launchDisabled
                ? "cursor-not-allowed bg-slate-700 text-slate-400"
                : running
                  ? "bg-amber-600"
                  : "bg-sky-600"
            )}
          >
            {running ? (
              <>
                <PauseIcon className="size-3.5" aria-hidden="true" />
                <span>إيقاف</span>
              </>
            ) : (
              <>
                <PlayIcon className="size-3.5 fill-current" aria-hidden="true" />
                <span>{launched ? "متابعة" : "إطلاق"}</span>
              </>
            )}
          </button>

          <button
            type="button"
            data-testid="step-back-btn"
            aria-label={`خطوة إلى الخلف (${Math.round(stepSizeS)} ثانية)`}
            onClick={() => onStep(-stepSizeS)}
            className="inline-flex size-8 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-slate-200 sm:size-9"
          >
            <StepForwardIcon className="size-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            data-testid="step-forward-btn"
            aria-label={`خطوة إلى الأمام (${Math.round(stepSizeS)} ثانية)`}
            onClick={() => onStep(stepSizeS)}
            className="inline-flex size-8 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-slate-200 sm:size-9"
          >
            <StepBackIcon className="size-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            data-testid="orbit-reset-btn"
            aria-label="إعادة ضبط المحاكاة"
            onClick={onReset}
            className="inline-flex size-8 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-slate-200 sm:size-9"
          >
            <RotateCcwIcon className="size-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1" role="group" aria-label="سرعة العرض">
          {TIME_SPEEDS.map((sp) => (
            <button
              key={sp}
              type="button"
              aria-pressed={speedMult === sp}
              onClick={() => onSpeedChange(sp)}
              className={cn(
                "min-h-7 rounded-lg px-1.5 text-[11px] font-bold tabular-nums sm:min-h-8 sm:px-2 sm:text-xs",
                speedMult === sp
                  ? "bg-sky-500 text-slate-950"
                  : "bg-slate-800 text-slate-300"
              )}
            >
              {sp}×
            </button>
          ))}
        </div>
      </div>

      {/* Scrubber row with engine-derived event markers */}
      <div className="flex items-center gap-2 text-xs">
        <span dir="ltr" data-testid="timeline-current-time" className="w-16 shrink-0 font-bold text-sky-300 tabular-nums">
          {formatSimDuration(clampedTime)}
        </span>

        <div className="relative flex flex-1 items-center">
          <input
            type="range"
            data-testid="orbit-timeline-slider"
            aria-label="الزمن في المحاكاة"
            min={0}
            max={safeDuration}
            step={Math.max(1, safeDuration / 300)}
            value={clampedTime}
            onPointerDown={onSeekStart}
            onChange={(e) => onSeek(Number(e.target.value))}
            className="h-7 w-full accent-sky-400"
          />
          {/* Event markers */}
          {events.map((ev, i) => {
            const pct = Math.max(0, Math.min(100, (ev.timeS / safeDuration) * 100))
            return (
              <span
                key={`${ev.type}-${i}`}
                title={`${EVENT_LABELS[ev.type] ?? ev.type}: ${formatSimDuration(ev.timeS)}`}
                style={{ insetInlineStart: `${pct.toFixed(1)}%` }}
                className={cn(
                  "pointer-events-none absolute top-0 size-2 -translate-x-1/2 rounded-full border border-slate-950",
                  EVENT_COLORS[ev.type] ?? "bg-slate-300"
                )}
              />
            )
          })}
        </div>

        <span dir="ltr" className="w-16 shrink-0 text-end text-slate-400 tabular-nums">
          {formatSimDuration(safeDuration)}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-400">
        <span dir="ltr">Δt = {formatSimDuration(stepSizeS)}</span>
        {reducedMotion && (
          <span className="truncate text-amber-300">
            وضع تقليل الحركة مفعّل
          </span>
        )}
      </div>
    </div>
  )
}
