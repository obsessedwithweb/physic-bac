import { ChevronDownIcon, SlidersHorizontalIcon } from "lucide-react"
import { useEffect, useState } from "react"

import type { OrbitFrameMode } from "@/components/labs/orbits/orbit-lab-types"
import {
  BODIES,
  getBodyLaunchBounds,
  getSpeedSliderRange,
  type BodyId,
} from "@/engine/physics/orbits"
import { formatPlainNumber, parseNumber } from "@/engine/units"
import { cn } from "@/lib/utils"

interface OrbitLaunchControlsProps {
  bodyId: BodyId
  altitudeKm: number
  launchSpeedKms: number
  directionDeg: number
  satMassKg: number
  prograde: boolean
  inclinationDeg: number
  frameMode: OrbitFrameMode
  allowBodySwitch?: boolean
  altitudeControlled?: boolean
  speedControlled?: boolean
  compact?: boolean
  defaultExpanded?: boolean
  onBodyChange: (id: BodyId) => void
  onAltitudeChange: (km: number) => void
  onSpeedChange: (kms: number) => void
  onDirectionChange: (deg: number) => void
  onMassChange: (kg: number) => void
  onProgradeChange: (prograde: boolean) => void
  onInclinationChange: (deg: number) => void
  onFrameModeChange: (mode: OrbitFrameMode) => void
}

const BODY_IDS: BodyId[] = ["earth", "mars", "jupiter", "saturn", "sun"]

export function OrbitLaunchControls({
  bodyId,
  altitudeKm,
  launchSpeedKms,
  directionDeg,
  satMassKg,
  prograde,
  inclinationDeg,
  frameMode,
  allowBodySwitch = true,
  altitudeControlled = false,
  speedControlled = false,
  compact = false,
  defaultExpanded = true,
  onBodyChange,
  onAltitudeChange,
  onSpeedChange,
  onDirectionChange,
  onMassChange,
  onProgradeChange,
  onInclinationChange,
  onFrameModeChange,
}: OrbitLaunchControlsProps) {
  const [expanded, setExpanded] = useState(defaultExpanded)
  const [altDraft, setAltDraft] = useState(String(Math.round(altitudeKm)))
  const [speedDraft, setSpeedDraft] = useState(launchSpeedKms.toFixed(2))
  const [inputErr, setInputErr] = useState<string | null>(null)

  const body = BODIES[bodyId]
  const bounds = getBodyLaunchBounds(bodyId)
  const speedRange = getSpeedSliderRange(bodyId, altitudeKm)
  const hasRotation = body.rotationPeriodS > 0

  useEffect(() => {
    setAltDraft(String(Math.round(altitudeKm)))
  }, [altitudeKm])

  useEffect(() => {
    setSpeedDraft(launchSpeedKms.toFixed(2))
  }, [launchSpeedKms])

  function commitAltDraft() {
    const parsed = parseNumber(altDraft)
    if (parsed === null || parsed < bounds.altMinKm || parsed > bounds.altMaxKm) {
      setInputErr(
        `أدخل ارتفاعاً بين ${bounds.altMinKm} و ${bounds.altMaxKm} km.`
      )
      setAltDraft(String(Math.round(altitudeKm)))
      return
    }
    setInputErr(null)
    onAltitudeChange(parsed)
  }

  function commitSpeedDraft() {
    const parsed = parseNumber(speedDraft)
    if (
      parsed === null ||
      parsed < speedRange.minKms ||
      parsed > speedRange.maxKms
    ) {
      setInputErr(
        `أدخل سرعة بين ${speedRange.minKms} و ${speedRange.maxKms} km/s.`
      )
      setSpeedDraft(launchSpeedKms.toFixed(2))
      return
    }
    setInputErr(null)
    onSpeedChange(parsed)
  }

  return (
    <div
      data-testid="orbit-launch-controls"
      className="rounded-xl border border-slate-800 bg-slate-900/90 text-xs text-slate-100"
    >
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
        className="flex min-h-9 w-full items-center justify-between gap-2 px-3 py-1.5 font-bold"
      >
        <span className="inline-flex items-center gap-1.5">
          <SlidersHorizontalIcon className="size-3.5 text-sky-400" aria-hidden="true" />
          <span>إعداد الإطلاق</span>
        </span>
        <ChevronDownIcon
          className={cn("size-4 transition-transform", expanded && "rotate-180")}
          aria-hidden="true"
        />
      </button>

      {expanded && (
        <div className="flex flex-col gap-2.5 border-t border-slate-800 p-2.5">
          {/* Body selector */}
          {!compact && allowBodySwitch && (
            <div className="flex flex-col gap-1">
              <span className="font-bold text-slate-300">الجسم المركزي</span>
              <div className="flex flex-wrap gap-1" role="group" aria-label="اختيار الجسم المركزي">
                {BODY_IDS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    data-testid={`body-btn-${id}`}
                    aria-pressed={bodyId === id}
                    onClick={() => onBodyChange(id)}
                    className={cn(
                      "min-h-8 rounded-lg border px-2 text-xs font-bold",
                      bodyId === id
                        ? "border-sky-400 bg-sky-500/25 text-white"
                        : "border-slate-700 bg-slate-800 text-slate-300"
                    )}
                  >
                    {BODIES[id].nameAr}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Altitude slider + numeric input + presets */}
          {!altitudeControlled && (
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="orbit-alt" className="font-bold text-slate-200">
                  الارتفاع h
                </label>
                <div className="flex items-center gap-1">
                  <input
                    id="orbit-alt-num"
                    data-testid="orbit-alt-num"
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    aria-label="قيمة الارتفاع بالكيلومتر"
                    value={altDraft}
                    onChange={(e) => setAltDraft(e.target.value)}
                    onBlur={commitAltDraft}
                    onKeyDown={(e) => e.key === "Enter" && commitAltDraft()}
                    className="w-24 rounded-md border border-slate-700 bg-slate-950 px-1.5 py-0.5 text-end text-xs font-bold text-sky-300 tabular-nums"
                  />
                  <span dir="ltr" className="text-[11px] text-slate-400">
                    km
                  </span>
                </div>
              </div>
              <input
                id="orbit-alt"
                type="range"
                min={bounds.altMinKm}
                max={bounds.altMaxKm}
                step={bounds.altStepKm}
                value={Math.max(bounds.altMinKm, Math.min(bounds.altMaxKm, altitudeKm))}
                onChange={(e) => onAltitudeChange(Number(e.target.value))}
                className="h-6 w-full accent-sky-400"
              />
              {!compact && (
                <div className="flex flex-wrap gap-1">
                  {bounds.presets.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      data-testid={`preset-${p.id}`}
                      onClick={() => onAltitudeChange(p.altitudeKm)}
                      className="rounded-md border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[11px] font-semibold text-slate-200 hover:border-sky-400/60"
                    >
                      {p.labelAr}{" "}
                      <span dir="ltr" className="inline-block">
                        ({formatPlainNumber(p.altitudeKm, 4)} km)
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Speed slider + numeric input + reference markers */}
          {!speedControlled && (
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="orbit-spd" className="font-bold text-slate-200">
                  السرعة الابتدائية v₀
                </label>
                <div className="flex items-center gap-1">
                  <input
                    id="orbit-spd-num"
                    data-testid="orbit-spd-num"
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    aria-label="قيمة السرعة الابتدائية بالكيلومتر في الثانية"
                    value={speedDraft}
                    onChange={(e) => setSpeedDraft(e.target.value)}
                    onBlur={commitSpeedDraft}
                    onKeyDown={(e) => e.key === "Enter" && commitSpeedDraft()}
                    className="w-20 rounded-md border border-slate-700 bg-slate-950 px-1.5 py-0.5 text-end text-xs font-bold text-emerald-300 tabular-nums"
                  />
                  <span dir="ltr" className="text-[11px] text-slate-400">
                    km/s
                  </span>
                </div>
              </div>
              <input
                id="orbit-spd"
                type="range"
                min={speedRange.minKms}
                max={speedRange.maxKms}
                step={speedRange.stepKms}
                value={Math.max(
                  speedRange.minKms,
                  Math.min(speedRange.maxKms, launchSpeedKms)
                )}
                onChange={(e) => onSpeedChange(Number(e.target.value))}
                className="h-6 w-full accent-emerald-400"
              />
              <div
                dir="ltr"
                className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-400 tabular-nums"
              >
                <span>
                  v_c = {formatPlainNumber(speedRange.vCircKms, 3)} km/s
                </span>
                <span>
                  v_esc = {formatPlainNumber(speedRange.vEscKms, 3)} km/s
                </span>
              </div>
            </div>
          )}

          {inputErr && (
            <p className="rounded-lg border border-amber-400/40 bg-amber-500/15 px-2 py-1 text-[11px] font-semibold text-amber-200">
              {inputErr}
            </p>
          )}

          {/* Launch direction angle β (radial/tangential component) */}
          {!compact && (
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="orbit-dir" className="font-bold text-slate-200">
                  زاوية الإطلاق عن المماس
                </label>
                <div className="flex items-center gap-1.5">
                  <span dir="ltr" className="font-bold text-teal-300 tabular-nums">
                    {directionDeg.toFixed(0)}°
                  </span>
                  {directionDeg !== 0 && (
                    <button
                      type="button"
                      onClick={() => onDirectionChange(0)}
                      className="rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-slate-200"
                    >
                      مماسي 0°
                    </button>
                  )}
                </div>
              </div>
              <input
                id="orbit-dir"
                data-testid="orbit-dir-slider"
                type="range"
                min={-45}
                max={45}
                step={1}
                value={directionDeg}
                onChange={(e) => onDirectionChange(Number(e.target.value))}
                className="h-6 w-full accent-teal-400"
              />
            </div>
          )}

          {/* Satellite mass slider (100 - 5000 kg) */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="orbit-mass" className="font-bold text-slate-200">
                كتلة القمر m
              </label>
              <span dir="ltr" data-testid="orbit-mass-value" className="font-bold text-amber-300 tabular-nums">
                {Math.round(satMassKg)} kg
              </span>
            </div>
            <input
              id="orbit-mass"
              data-testid="orbit-mass-slider"
              type="range"
              min={100}
              max={5000}
              step={100}
              value={satMassKg}
              onChange={(e) => onMassChange(Number(e.target.value))}
              className="h-6 w-full accent-amber-400"
            />
          </div>

          {/* Direction & inclination & reference frame (only when body has rotation) */}
          {!compact && hasRotation && (
            <div className="flex flex-col gap-2 border-t border-slate-800 pt-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  data-testid="prograde-toggle-btn"
                  aria-pressed={prograde}
                  onClick={() => onProgradeChange(!prograde)}
                  className={cn(
                    "min-h-8 flex-1 rounded-lg border px-2 py-1 text-xs font-bold",
                    prograde
                      ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                      : "border-rose-400/50 bg-rose-500/20 text-rose-200"
                  )}
                >
                  {prograde ? "نفس جهة دوران الأرض" : "عكس جهة دوران الأرض"}
                </button>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="orbit-inclination" className="font-bold text-slate-200">
                    ميل مستوى المدار
                  </label>
                  <span dir="ltr" data-testid="orbit-inclination-value" className="font-bold text-sky-300 tabular-nums">
                    {inclinationDeg.toFixed(0)}°
                  </span>
                </div>
                <input
                  id="orbit-inclination"
                  data-testid="orbit-inclination-slider"
                  type="range"
                  min={0}
                  max={90}
                  step={1}
                  value={inclinationDeg}
                  onChange={(e) => onInclinationChange(Number(e.target.value))}
                  className="h-6 w-full accent-sky-400"
                />
                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    data-testid="inclination-equator-btn"
                    onClick={() => onInclinationChange(0)}
                    className={cn(
                      "rounded-md border px-2 py-0.5 text-[11px] font-semibold",
                      inclinationDeg === 0
                        ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
                        : "border-slate-700 bg-slate-800 text-slate-300"
                    )}
                  >
                    الاستواء (0°)
                  </button>
                  <button
                    type="button"
                    data-testid="inclination-algiers-btn"
                    onClick={() => onInclinationChange(36)}
                    className={cn(
                      "rounded-md border px-2 py-0.5 text-[11px] font-semibold",
                      inclinationDeg === 36
                        ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                        : "border-slate-700 bg-slate-800 text-slate-300"
                    )}
                  >
                    الجزائر (36°)
                  </button>
                </div>
              </div>

              {bodyId === "earth" && (
                <div className="flex items-center gap-1" role="group" aria-label="المرجع">
                  <button
                    type="button"
                    data-testid="frame-inertial-btn"
                    aria-pressed={frameMode === "inertial"}
                    onClick={() => onFrameModeChange("inertial")}
                    className={cn(
                      "min-h-8 flex-1 rounded-lg border px-2 text-xs font-bold",
                      frameMode === "inertial"
                        ? "border-sky-400 bg-sky-500/25 text-white"
                        : "border-slate-700 bg-slate-800 text-slate-300"
                    )}
                  >
                    مرجع قصوري
                  </button>
                  <button
                    type="button"
                    data-testid="frame-earth-fixed-btn"
                    aria-pressed={frameMode === "earth-fixed"}
                    onClick={() => onFrameModeChange("earth-fixed")}
                    className={cn(
                      "min-h-8 flex-1 rounded-lg border px-2 text-xs font-bold",
                      frameMode === "earth-fixed"
                        ? "border-sky-400 bg-sky-500/25 text-white"
                        : "border-slate-700 bg-slate-800 text-slate-300"
                    )}
                  >
                    مرتبط بالأرض
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
