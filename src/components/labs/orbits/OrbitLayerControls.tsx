import { ChevronDownIcon, LayersIcon } from "lucide-react"
import { useState } from "react"

import type { OrbitLayerVisibility } from "@/components/labs/orbits/orbit-lab-types"
import { cn } from "@/lib/utils"

interface OrbitLayerControlsProps {
  layers: OrbitLayerVisibility
  onToggle: (key: keyof OrbitLayerVisibility) => void
  defaultExpanded?: boolean
}

const LAYER_ITEMS: Array<{
  key: keyof OrbitLayerVisibility
  label: string
  swatch: string
}> = [
  { key: "orbitPath", label: "المسار المتوقّع", swatch: "bg-sky-400" },
  { key: "historyTrail", label: "أثر الحركة", swatch: "bg-cyan-300" },
  { key: "equalTimeMarkers", label: "نقاط أزمنة متساوية", swatch: "bg-yellow-300" },
  { key: "velocityVector", label: "شعاع السرعة v", swatch: "bg-emerald-400" },
  { key: "gravityAccelerationVector", label: "التسارع g / a_n", swatch: "bg-rose-400" },
  { key: "gravityForceVector", label: "قوة الجذب F_g", swatch: "bg-amber-400" },
  { key: "positionVector", label: "شعاع الموضع r", swatch: "bg-slate-300" },
  { key: "componentVectors", label: "المركبتان v_r و v_t", swatch: "bg-teal-300" },
  { key: "apsisMarkers", label: "الحضيض والأوج", swatch: "bg-orange-400" },
  { key: "referenceCircle", label: "دائرة مرجعية", swatch: "bg-violet-400" },
  { key: "sweptAreas", label: "مساحات متساوية الزمن", swatch: "bg-emerald-300" },
]

export function OrbitLayerControls({
  layers,
  onToggle,
  defaultExpanded = false,
}: OrbitLayerControlsProps) {
  const [expanded, setExpanded] = useState(defaultExpanded)
  const activeCount = Object.values(layers).filter(Boolean).length

  return (
    <div
      data-testid="orbit-layer-controls"
      className="rounded-xl border border-slate-800 bg-slate-900/90 text-xs"
    >
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
        className="flex min-h-9 w-full items-center justify-between gap-2 px-3 py-1.5 font-bold text-slate-100"
      >
        <span className="inline-flex items-center gap-1.5">
          <LayersIcon className="size-3.5 text-sky-400" aria-hidden="true" />
          <span>ما يظهر في المشهد</span>
        </span>
        <span className="flex items-center gap-1.5 text-slate-300">
          <span>{activeCount} مفعّل</span>
          <ChevronDownIcon
            className={cn("size-4 transition-transform", expanded && "rotate-180")}
            aria-hidden="true"
          />
        </span>
      </button>

      {expanded && (
        <div className="grid grid-cols-2 gap-1.5 border-t border-slate-800 p-2.5">
          {LAYER_ITEMS.map((item) => {
            const on = layers[item.key]
            return (
              <button
                key={item.key}
                type="button"
                role="switch"
                aria-checked={on}
                data-testid={`layer-toggle-${item.key}`}
                onClick={() => onToggle(item.key)}
                className={cn(
                  "flex min-h-8 items-center gap-1.5 rounded-lg border px-2 py-1 text-start font-semibold transition-colors",
                  on
                    ? "border-sky-400/55 bg-sky-500/20 text-white"
                    : "border-slate-700/80 bg-slate-800/70 text-slate-400"
                )}
              >
                <span
                  className={cn(
                    "size-2.5 shrink-0 rounded-full",
                    on ? item.swatch : "bg-slate-600"
                  )}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </button>
            )
          })}
          <p className="col-span-2 mt-0.5 text-[11px] leading-snug text-slate-400">
            تُضبط أطوال الأشعة لسهولة القراءة ولا تُقارن مقاديرها المختلفة مباشرة على نفس المقياس.
          </p>
        </div>
      )}
    </div>
  )
}
