import { ChevronDownIcon, GaugeIcon } from "lucide-react"
import { useState } from "react"

import {
  CLASSIFICATION_LABELS_AR,
  formatSimDuration,
} from "@/components/labs/orbits/orbit-lab-types"
import type {
  OrbitDiagnostics,
  OrbitSimulationResult,
} from "@/engine/physics/orbits"
import { formatPlainNumber } from "@/engine/units"
import { cn } from "@/lib/utils"

interface OrbitTelemetryProps {
  diagnostics: OrbitDiagnostics
  sim: OrbitSimulationResult
  simTimeS: number
  satelliteMassKg: number
  defaultExpanded?: boolean
}

function TelemetryRow({
  label,
  value,
  highlightCls,
}: {
  label: string
  value: string
  highlightCls?: string
}) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 py-1 last:border-b-0">
      <span className="text-slate-300">{label}</span>
      <span
        dir="ltr"
        className={cn("font-bold tabular-nums", highlightCls ?? "text-slate-100")}
      >
        {value}
      </span>
    </div>
  )
}

/**
 * Collapsible telemetry panel showing live values and advanced orbit diagnostics.
 * Every number comes straight from the pure physics engine; undefined values show "غير معرّف".
 */
export function OrbitTelemetry({
  diagnostics,
  sim,
  simTimeS,
  satelliteMassKg,
  defaultExpanded = false,
}: OrbitTelemetryProps) {
  const [expanded, setExpanded] = useState(defaultExpanded)
  const { elements, body } = sim

  const hPeriKm =
    elements.periapsisM !== null ? (elements.periapsisM - body.radiusM) / 1000 : null
  const hApoKm =
    elements.apoapsisM !== null ? (elements.apoapsisM - body.radiusM) / 1000 : null

  return (
    <div
      data-testid="orbit-telemetry-panel"
      className="rounded-xl border border-slate-800 bg-slate-900/90 text-xs"
    >
      <button
        type="button"
        data-testid="toggle-telemetry-btn"
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
        className="flex min-h-9 w-full items-center justify-between gap-2 px-3 py-1.5 font-bold text-slate-100"
      >
        <span className="inline-flex items-center gap-1.5">
          <GaugeIcon className="size-3.5 text-sky-400" aria-hidden="true" />
          <span>القياسات</span>
        </span>
        <span className="flex items-center gap-2 text-slate-300 tabular-nums" dir="ltr">
          <span>{formatPlainNumber(diagnostics.speedMps / 1000, 3)} km/s</span>
          <ChevronDownIcon
            className={cn("size-4 transition-transform", expanded && "rotate-180")}
            aria-hidden="true"
          />
        </span>
      </button>

      {/* Essential compact live metrics always visible */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 border-t border-slate-800/80 px-3 py-1.5 text-xs">
        <TelemetryRow
          label="الارتفاع h"
          value={`${formatPlainNumber(diagnostics.altitudeM / 1000, 4)} km`}
          highlightCls="text-sky-300"
        />
        <TelemetryRow
          label="نصف القطر r"
          value={`${formatPlainNumber(diagnostics.radiusM / 1000, 4)} km`}
        />
        <TelemetryRow
          label="السرعة v"
          value={`${formatPlainNumber(diagnostics.speedMps / 1000, 3)} km/s`}
          highlightCls="text-emerald-300"
        />
        <TelemetryRow
          label="الزمن t"
          value={formatSimDuration(simTimeS)}
        />
        <TelemetryRow
          label="التسارع g(r)"
          value={`${formatPlainNumber(diagnostics.gravitationalAccelerationMps2, 3)} m/s²`}
          highlightCls="text-rose-300"
        />
        <TelemetryRow
          label="قوة الجذب F_g"
          value={`${formatPlainNumber(diagnostics.gravitationalForceN, 3)} N`}
          highlightCls="text-amber-300"
        />
      </div>

      {/* Expanded diagnostics */}
      {expanded && (
        <div
          data-testid="telemetry-diagnostics"
          className="flex flex-col gap-1 border-t border-slate-800 px-3 py-2 text-xs"
        >
          <p className="font-bold text-sky-300">خصائص المدار</p>
          <TelemetryRow
            label="المركبة الشعاعية v_r"
            value={`${formatPlainNumber(
              Math.abs(diagnostics.radialSpeedMps) < diagnostics.speedMps * 1e-6
                ? 0
                : diagnostics.radialSpeedMps / 1000,
              3
            )} km/s`}
          />
          <TelemetryRow
            label="المركبة المماسية v_t"
            value={`${formatPlainNumber(diagnostics.tangentialSpeedMps / 1000, 3)} km/s`}
          />
          <TelemetryRow
            label="التسارع الناظمي a_n"
            value={`${formatPlainNumber(diagnostics.normalAccelerationMps2, 3)} m/s²`}
          />
          <TelemetryRow
            label="نوع المسار"
            value={CLASSIFICATION_LABELS_AR[sim.classification] ?? sim.classification}
          />
          <TelemetryRow
            label="الاختلاف المركزي e"
            value={
              Number.isFinite(elements.eccentricity)
                ? formatPlainNumber(elements.eccentricity, 3)
                : "غير معرّف"
            }
          />
          <TelemetryRow
            label="السرعة الدائرية v_c"
            value={`${formatPlainNumber(diagnostics.circularSpeedMps / 1000, 3)} km/s`}
          />
          <TelemetryRow
            label="سرعة الإفلات v_esc"
            value={`${formatPlainNumber(diagnostics.escapeSpeedMps / 1000, 3)} km/s`}
          />
          <TelemetryRow
            label="الدور المداري T"
            value={elements.periodS !== null ? formatSimDuration(elements.periodS) : "غير معرّف"}
          />
          <TelemetryRow
            label="الحضيض (r_p / h_p)"
            value={
              elements.periapsisM !== null && hPeriKm !== null
                ? `${formatPlainNumber(elements.periapsisM / 1000, 4)} / ${formatPlainNumber(hPeriKm, 3)} km`
                : "غير معرّف"
            }
          />
          <TelemetryRow
            label="الأوج (r_a / h_a)"
            value={
              elements.apoapsisM !== null && hApoKm !== null
                ? `${formatPlainNumber(elements.apoapsisM / 1000, 4)} / ${formatPlainNumber(hApoKm, 3)} km`
                : "غير معرّف"
            }
          />
          <TelemetryRow
            label="الطاقة النوعية ε"
            value={
              Number.isFinite(diagnostics.specificEnergyJPerKg)
                ? `${formatPlainNumber(diagnostics.specificEnergyJPerKg / 1e6, 3)} MJ/kg`
                : "غير معرّف"
            }
          />
          <TelemetryRow
            label="العزم الحركي النوعي"
            value={
              Number.isFinite(diagnostics.specificAngularMomentumM2PerS)
                ? `${formatPlainNumber(diagnostics.specificAngularMomentumM2PerS / 1e9, 3)}×10⁹ m²/s`
                : "غير معرّف"
            }
          />
          <p className="mt-1 rounded-lg border border-slate-800 bg-slate-950/70 px-2 py-1 text-[11px] leading-snug text-slate-300">
            عند كتلة {Math.round(satelliteMassKg)} kg تتغير قوة الجذب F_g طرداً مع الكتلة، بينما يبقى التسارع g(r) والمسار المثالي ثابتَين.
          </p>
        </div>
      )}
    </div>
  )
}
