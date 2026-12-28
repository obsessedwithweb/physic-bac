import { scaleLinear } from "d3-scale"
import {
  ArrowLeftIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  LockIcon,
  PlayIcon,
  SlidersHorizontalIcon,
  XIcon,
} from "lucide-react"
import { useMemo, useState } from "react"

import { DesignMascot } from "@/components/design/DesignMascot"
import { Formula } from "@/components/primitives/Formula"
import { DirectionProvider } from "@/components/ui/direction"
import { generateE10 } from "@/engine/generate/e10"
import { aOfVSeries, vOfTSeries } from "@/engine/measure/graph"
import { VerticalMotion } from "@/engine/physics/vertical-motion"
import { formatNumber, formatPlainNumber } from "@/engine/units"
import { cn } from "@/lib/utils"

type StyleVariant = "tactile" | "studio"
type ScreenId = "path" | "predict" | "explore" | "exercise"

const PATH_ITEMS = [
  { id: "l1", kind: "lesson" as const, title: "لماذا لا يستمر المظلي في التسارع؟", status: "current" as const, meta: "درس تفاعلي" },
  { id: "q1", kind: "practice" as const, title: "تمييز النظام الانتقالي والدائم", status: "ready" as const, meta: "تدريب سريع" },
  { id: "l2", kind: "lesson" as const, title: "القوى أثناء السقوط", status: "soon" as const, meta: "قريباً" },
  { id: "l3", kind: "lesson" as const, title: "المعادلة التفاضلية للسرعة", status: "soon" as const, meta: "قريباً" },
  { id: "l4", kind: "lesson" as const, title: "السرعة الحدية", status: "soon" as const, meta: "قريباً" },
  { id: "l5", kind: "lesson" as const, title: "قراءة البيان واستخراج الثوابت", status: "soon" as const, meta: "قريباً" },
  { id: "ex", kind: "exam" as const, title: "تمرين بكالوريا: المظلي", status: "soon" as const, meta: "قريباً" },
  { id: "l6", kind: "lesson" as const, title: "السقوط الحر دون هواء", status: "soon" as const, meta: "قريباً" },
]

function MiniCurve({ kind, selected }: { kind: "linear" | "asym" | "down"; selected: boolean }) {
  const path =
    kind === "linear"
      ? "M 10 46 L 86 10"
      : kind === "asym"
        ? "M 10 46 Q 28 16 86 14"
        : "M 10 14 Q 36 32 86 44"
  return (
    <svg className="plot block h-11 w-full" viewBox="0 0 96 54" aria-hidden="true">
      <rect x="0" y="0" width="96" height="54" rx="6" fill="var(--exam-paper)" />
      <line x1="10" y1="46" x2="88" y2="46" stroke="#64748B" strokeWidth="1.4" />
      <line x1="10" y1="46" x2="10" y2="8" stroke="#64748B" strokeWidth="1.4" />
      {kind === "asym" && (
        <line x1="10" y1="14" x2="86" y2="14" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />
      )}
      <path
        d={path}
        fill="none"
        stroke={selected ? "#4338CA" : "#15803D"}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

function ParachutistCompact({
  pLen,
  fLen,
  showF,
}: {
  pLen: number
  fLen: number
  showF: boolean
}) {
  return (
    <svg
      className="stage mx-auto block h-full w-auto max-w-[128px]"
      viewBox="0 0 130 165"
      role="img"
      aria-label="رسم المظلي مع شعاعي الثقل والاحتكاك"
    >
      <rect x="0" y="0" width="130" height="165" rx="10" fill="var(--exam-paper)" />
      {/* Downward axis */}
      <line x1="18" y1="18" x2="18" y2="148" stroke="#334155" strokeWidth="1.4" />
      <polygon points="18,153 14,144 22,144" fill="#334155" />
      <text x="12" y="148" fill="#334155" fontSize="10" textAnchor="end">z</text>

      <g transform="translate(74, 78)">
        <path d="M -28 -26 A 28 22 0 0 1 28 -26 Z" fill="#E2E8F0" stroke="#1E293B" strokeWidth="1.6" />
        <line x1="-22" y1="-26" x2="-4" y2="-4" stroke="#475569" strokeWidth="1.1" />
        <line x1="0" y1="-26" x2="0" y2="-4" stroke="#475569" strokeWidth="1.1" />
        <line x1="22" y1="-26" x2="4" y2="-4" stroke="#475569" strokeWidth="1.1" />
        <circle cx="0" cy="0" r="7" fill="#0F172A" />

        {/* P down (red) */}
        <line x1="0" y1="0" x2="0" y2={pLen} stroke="#B91C1C" strokeWidth="3" />
        <polygon points={`0,${pLen + 6} -5,${pLen - 3} 5,${pLen - 3}`} fill="#B91C1C" />
        <text x="10" y={pLen + 2} fill="#B91C1C" fontSize="12" fontWeight="700">P</text>

        {/* f up (orange) */}
        {showF && fLen > 4 && (
          <g>
            <line x1="-2" y1="0" x2="-2" y2={-fLen} stroke="#C2410C" strokeWidth="3" />
            <polygon points={`-2,${-fLen - 6} -7,${-fLen + 3} 3,${-fLen + 3}`} fill="#C2410C" />
            <text
              x="-12"
              y={-fLen + 3}
              fill="#C2410C"
              stroke="var(--exam-paper)"
              strokeWidth="4"
              strokeLinejoin="round"
              style={{ paintOrder: "stroke" }}
              fontSize="12"
              fontWeight="700"
              textAnchor="end"
            >
              f
            </text>
          </g>
        )}
      </g>
    </svg>
  )
}

function ExploreVPlot({ k }: { k: number }) {
  const baseParams = useMemo(() => ({ ...generateE10(0).params, k }), [k])
  const derived = useMemo(() => VerticalMotion.derive(baseParams), [baseParams])
  const vLim = derived.v_lim.value
  const tMax = 8
  const series = useMemo(() => vOfTSeries(baseParams, tMax, 40), [baseParams])

  const xScale = scaleLinear().domain([0, tMax]).range([30, 198])
  const yMax = Math.max(22, Math.ceil((vLim * 1.15) / 5) * 5)
  const yScale = scaleLinear().domain([0, yMax]).range([132, 18])

  const pathD = series
    .map((pt, idx) => `${idx === 0 ? "M" : "L"} ${xScale(pt.x).toFixed(1)} ${yScale(pt.y).toFixed(1)}`)
    .join(" ")

  return (
    <svg
      className="plot block h-full w-full"
      viewBox="0 0 212 165"
      role="img"
      aria-label="منحنى السرعة بدلالة الزمن مع السرعة الحدية"
    >
      <rect x="0" y="0" width="212" height="165" rx="10" fill="var(--exam-paper)" />
      {/* Subtle grid */}
      {[5, 10, 15, 20].filter((v) => v <= yMax).map((v) => (
        <line
          key={`gy-${v}`}
          x1="30"
          y1={yScale(v)}
          x2="198"
          y2={yScale(v)}
          stroke="var(--exam-grid-minor)"
          strokeWidth="0.9"
        />
      ))}
      {/* Axes */}
      <line x1="30" y1="132" x2="202" y2="132" stroke="#1E293B" strokeWidth="1.5" />
      <line x1="30" y1="132" x2="30" y2="14" stroke="#1E293B" strokeWidth="1.5" />
      {/* Asymptote */}
      <line
        x1="30"
        y1={yScale(vLim)}
        x2="198"
        y2={yScale(vLim)}
        stroke="#0F766E"
        strokeWidth="1.3"
        strokeDasharray="4 3"
      />
      <text x="196" y={yScale(vLim) - 5} fill="#0F766E" fontSize="10" fontWeight="700" textAnchor="end">
        v
        <tspan dy="2.5" fontSize="8">ℓ</tspan>
        <tspan dy="-2.5"> = {formatPlainNumber(vLim, 3)}</tspan>
      </text>
      {/* Curve */}
      <path d={pathD} fill="none" stroke="#15803D" strokeWidth="2.8" strokeLinecap="round" />
      <text x="114" y="153" fill="#334155" fontSize="10" textAnchor="middle">t (s)</text>
      <text x="34" y="24" fill="#334155" fontSize="10" textAnchor="start">v (m/s)</text>
      <text x="25" y="135" fill="#334155" fontSize="9.5" textAnchor="end">0</text>
      <text x="198" y="144" fill="#334155" fontSize="9.5" textAnchor="end">8</text>
    </svg>
  )
}

function ExerciseAVPlot() {
  const variant = useMemo(() => generateE10(0), [])
  const series = useMemo(() => aOfVSeries(variant.params, 2), [variant.params])
  const xMax = variant.graph.xMax
  const yMax = variant.graph.yMax

  const xScale = scaleLinear().domain([0, xMax]).range([36, 326])
  const yScale = scaleLinear().domain([0, yMax]).range([156, 16])

  const xTicks = [0, 5, 10, 15, 20].filter((x) => x <= xMax)
  const yTicks = [0, 2, 4, 6, 8, 10, 12].filter((y) => y <= yMax)

  return (
    <svg
      className="plot mx-auto block h-auto w-full"
      viewBox="0 0 344 190"
      role="img"
      aria-label="بيان التسارع بدلالة السرعة على ورق مليمتري"
    >
      <rect x="0" y="0" width="344" height="190" rx="6" fill="var(--exam-paper)" />
      {/* Minor grid */}
      <g stroke="var(--exam-grid-minor)" strokeWidth="0.65">
        {Array.from({ length: xMax }, (_, i) => i + 1).map((v) => (
          <line key={`mx-${v}`} x1={xScale(v)} y1={16} x2={xScale(v)} y2={156} />
        ))}
        {Array.from({ length: Math.floor(yMax / 0.4) }, (_, i) => (i + 1) * 0.4)
          .filter((y) => y < yMax)
          .map((y) => (
            <line key={`my-${y.toFixed(1)}`} x1={36} y1={yScale(y)} x2={326} y2={yScale(y)} />
          ))}
      </g>
      {/* Major grid */}
      <g stroke="var(--exam-grid-major)" strokeWidth="1">
        {xTicks.map((x) => (
          <line key={`gx-${x}`} x1={xScale(x)} y1={16} x2={xScale(x)} y2={156} />
        ))}
        {yTicks.map((y) => (
          <line key={`gy-${y}`} x1={36} y1={yScale(y)} x2={326} y2={yScale(y)} />
        ))}
      </g>
      {/* Axes */}
      <line x1={36} y1={156} x2={332} y2={156} stroke="#1C1917" strokeWidth="1.6" />
      <polygon points="336,156 328,152 328,160" fill="#1C1917" />
      <line x1={36} y1={156} x2={36} y2={12} stroke="#1C1917" strokeWidth="1.6" />
      <polygon points="36,8 32,16 40,16" fill="#1C1917" />
      {/* Line */}
      <line
        x1={xScale(series[0].x)}
        y1={yScale(series[0].y)}
        x2={xScale(series[series.length - 1].x)}
        y2={yScale(series[series.length - 1].y)}
        stroke="#1D4ED8"
        strokeWidth="2.6"
      />
      {/* Labels */}
      <g fill="#1C1917" fontSize="10.5" fontFamily="IBM Plex Sans Arabic, sans-serif">
        {xTicks.map((x) => (
          <text key={`tx-${x}`} x={xScale(x)} y={170} textAnchor="middle">{x}</text>
        ))}
        {yTicks.map((y) => (
          <text key={`ty-${y}`} x={30} y={yScale(y) + 4} textAnchor="end">{y}</text>
        ))}
        <text x={181} y={184} textAnchor="middle" fontWeight="600">v (m/s)</text>
        <text x={42} y={24} textAnchor="start" fontWeight="600">a (m/s²)</text>
      </g>
    </svg>
  )
}

export function DesignScreens() {
  const [style, setStyle] = useState<StyleVariant>("tactile")
  const [screen, setScreen] = useState<ScreenId>("path")
  const [prediction, setPrediction] = useState<"linear" | "asym" | "down">("asym")
  const [dragK, setDragK] = useState<number>(80)
  const [statementOpen, setStatementOpen] = useState<boolean>(false)
  const [exerciseInput, setExerciseInput] = useState<string>("")

  const e10 = useMemo(() => generateE10(0), [])
  const exploreParams = useMemo(() => ({ ...e10.params, k: dragK }), [e10.params, dragK])
  const exploreDerived = useMemo(() => VerticalMotion.derive(exploreParams), [exploreParams])

  const isTactile = style === "tactile"
  const availableCount = PATH_ITEMS.filter((i) => i.status !== "soon").length
  const totalLessonCount = PATH_ITEMS.filter((i) => i.kind === "lesson" && i.status !== "soon").length

  const primaryBtnClass = isTactile
    ? "min-h-12 w-full rounded-2xl border-b-4 border-[#312E81] bg-[#4338CA] px-5 text-sm font-bold text-white transition-transform duration-100 active:translate-y-[2px] active:border-b-2"
    : "min-h-12 w-full rounded-xl border-2 border-[#111827] bg-[#111827] px-5 text-sm font-bold text-white shadow-[0_3px_0_#111827] transition-transform duration-100 active:translate-y-[2px] active:shadow-[0_1px_0_#111827]"

  const examBtnClass = isTactile
    ? "min-h-12 w-full rounded-xl border border-[#312E81] bg-[#4338CA] px-5 text-sm font-semibold text-white transition-transform duration-100 active:scale-[0.98]"
    : "min-h-12 w-full rounded-lg border border-[#111827] bg-[#111827] px-5 text-sm font-semibold text-white transition-transform duration-100 active:scale-[0.98]"

  const dotBg = !isTactile && screen !== "exercise"
    ? {
        backgroundImage: "radial-gradient(#CBD5E1 1px, transparent 1px)",
        backgroundSize: "18px 18px",
      }
    : undefined

  return (
    <DirectionProvider direction="rtl">
      <div className="min-h-svh bg-[#E2E8F0]/70 sm:flex sm:flex-col sm:items-center sm:gap-4 sm:py-6">
        {/* Compact floating design switcher (compact single row, zero distraction) */}
        <div
          data-testid="design-controls"
          className="sticky top-0 z-50 flex w-full flex-wrap items-center justify-between gap-2 border-b border-slate-300 bg-white/95 px-2.5 py-2 backdrop-blur-sm sm:static sm:w-[390px] sm:rounded-2xl sm:border sm:shadow-sm"
        >
          <div className="flex items-center gap-1" role="group" aria-label="الأسلوب البصري">
            {(
              [
                { id: "tactile", label: "تفاعلي بارز" },
                { id: "studio", label: "مرسم واضح" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={style === opt.id}
                onClick={() => setStyle(opt.id)}
                className={cn(
                  "min-h-9 rounded-lg px-2.5 text-xs font-bold",
                  style === opt.id
                    ? opt.id === "tactile"
                      ? "bg-[#4338CA] text-white"
                      : "bg-[#111827] text-white"
                    : "bg-slate-100 text-slate-700"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1" role="group" aria-label="الشاشات">
            {(
              [
                { id: "path", label: "المسار" },
                { id: "predict", label: "توقّع" },
                { id: "explore", label: "جرّب" },
                { id: "exercise", label: "تمرين" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={screen === tab.id}
                onClick={() => setScreen(tab.id)}
                className={cn(
                  "min-h-9 rounded-lg px-2 text-xs font-semibold",
                  screen === tab.id
                    ? "bg-amber-100 text-amber-900 ring-1 ring-amber-400"
                    : "text-slate-600 hover:bg-slate-100"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 390 x 844 native phone canvas */}
        <div
          data-testid="phone-canvas"
          data-style={style}
          data-screen={screen}
          style={dotBg}
          className={cn(
            "relative flex h-[calc(100dvh-53px)] w-full flex-col overflow-hidden text-[#0F172A] sm:h-[844px] sm:w-[390px] sm:rounded-[28px] sm:border sm:border-slate-300 sm:shadow-xl",
            screen === "exercise"
              ? "bg-[#FAFAF9]"
              : isTactile
                ? "bg-[#F4F7FC]"
                : "bg-white"
          )}
        >
          {/* SCREEN 1: CHAPTER PATH */}
          {screen === "path" && (
            <div className="flex h-full flex-col">
              {/* Calm compact header */}
              <header
                className={cn(
                  "flex items-center justify-between gap-3 border-b px-4 py-3.5",
                  isTactile ? "border-indigo-100 bg-white" : "border-[#111827]/15 bg-white"
                )}
              >
                <div className="flex items-center gap-2.5">
                  <DesignMascot variant={isTactile ? "noqta" : "shoa"} mood="happy" size={38} />
                  <div>
                    <h1 className="text-base font-bold leading-tight text-[#0F172A]">
                      السقوط الشاقولي
                    </h1>
                    <p className="text-xs text-[#475569] tabular-nums">
                      {totalLessonCount} درس متاح الآن · {availableCount} خطوات جاهزة
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-xs font-bold tabular-nums",
                    isTactile
                      ? "bg-indigo-50 text-[#4338CA]"
                      : "bg-amber-100 text-amber-900"
                  )}
                >
                  0 / {PATH_ITEMS.length}
                </span>
              </header>

              {/* Vertical Path */}
              <div className="flex-1 overflow-y-auto px-4 py-4">
                {isTactile ? (
                  <ol className="relative flex flex-col items-center gap-4 pb-4">
                    {PATH_ITEMS.map((item, idx) => {
                      const offsetClass =
                        idx % 4 === 1
                          ? "translate-x-8"
                          : idx % 4 === 3
                            ? "-translate-x-8"
                            : ""
                      const isCurrent = item.status === "current"
                      const isSoon = item.status === "soon"
                      return (
                        <li
                          key={item.id}
                          className={cn("relative flex flex-col items-center gap-1.5", offsetClass)}
                        >
                          {isCurrent && (
                            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900 ring-1 ring-amber-400">
                              ابدأ هنا
                            </span>
                          )}
                          <button
                            type="button"
                            disabled={isSoon}
                            onClick={() => isCurrent && setScreen("predict")}
                            className={cn(
                              "flex size-16 items-center justify-center rounded-full border-b-4 transition-transform duration-100",
                              isCurrent
                                ? "border-[#312E81] bg-[#4338CA] text-white active:translate-y-[2px] active:border-b-2"
                                : item.status === "ready"
                                  ? "border-slate-300 bg-white text-[#4338CA] ring-2 ring-indigo-100"
                                  : "border-slate-300 bg-slate-200 text-slate-500"
                            )}
                          >
                            {isCurrent ? (
                              <PlayIcon className="size-6 fill-current" aria-hidden="true" />
                            ) : isSoon ? (
                              <LockIcon className="size-5" aria-hidden="true" />
                            ) : (
                              <CheckIcon className="size-5" aria-hidden="true" />
                            )}
                          </button>
                          <div className="max-w-44 text-center">
                            <p
                              className={cn(
                                "text-xs font-bold leading-snug",
                                isSoon ? "text-slate-500" : "text-[#0F172A]"
                              )}
                            >
                              {item.title}
                            </p>
                            <p className="text-[11px] text-[#475569]">{item.meta}</p>
                          </div>
                        </li>
                      )
                    })}
                  </ol>
                ) : (
                  <ol className="relative flex flex-col gap-3 border-s-2 border-[#111827]/20 ps-5 pb-4">
                    {PATH_ITEMS.map((item, idx) => {
                      const isCurrent = item.status === "current"
                      const isSoon = item.status === "soon"
                      return (
                        <li key={item.id} className="relative">
                          <span
                            aria-hidden="true"
                            className={cn(
                              "absolute -start-[29px] top-3.5 flex size-4 items-center justify-center rounded-sm border-2",
                              isCurrent
                                ? "border-[#111827] bg-[#F59E0B]"
                                : isSoon
                                  ? "border-slate-300 bg-slate-100"
                                  : "border-[#111827] bg-white"
                            )}
                          />
                          <div
                            className={cn(
                              "flex items-center justify-between gap-3 rounded-xl border-2 px-3.5 py-3",
                              isCurrent
                                ? "border-[#111827] bg-white shadow-[0_3px_0_#111827]"
                                : isSoon
                                  ? "border-slate-200 bg-slate-50 text-slate-500"
                                  : "border-slate-300 bg-white"
                            )}
                          >
                            <div className="flex flex-col gap-0.5">
                              <span className="text-[11px] font-bold text-[#475569] tabular-nums">
                                خطوة {idx + 1} · {item.meta}
                              </span>
                              <span
                                className={cn(
                                  "text-sm font-bold leading-snug",
                                  isSoon ? "text-slate-500" : "text-[#0F172A]"
                                )}
                              >
                                {item.title}
                              </span>
                            </div>
                            {isCurrent ? (
                              <span className="shrink-0 rounded-md bg-amber-100 px-2 py-1 text-[11px] font-bold text-amber-900">
                                الآن
                              </span>
                            ) : isSoon ? (
                              <LockIcon className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
                            ) : (
                              <ArrowLeftIcon className="size-4 shrink-0 text-[#111827]" aria-hidden="true" />
                            )}
                          </div>
                        </li>
                      )
                    })}
                  </ol>
                )}
              </div>

              {/* Fixed bottom CTA */}
              <div className="border-t border-slate-200 bg-white px-4 py-3">
                <button
                  type="button"
                  onClick={() => setScreen("predict")}
                  className={primaryBtnClass}
                >
                  تابع الدرس الأول
                </button>
              </div>
            </div>
          )}

          {/* SCREEN 2: LESSON PREDICT */}
          {screen === "predict" && (
            <div className="flex h-full flex-col">
              {/* Focus shell header: close + progress bar only */}
              <div className="flex items-center gap-3 px-4 py-3">
                <button
                  type="button"
                  aria-label="إغلاق الدرس"
                  onClick={() => setScreen("path")}
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0F172A]"
                >
                  <XIcon className="size-5" aria-hidden="true" />
                </button>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200" aria-label="تقدّم الدرس">
                  <div
                    className={cn(
                      "h-full w-2/6 rounded-full",
                      isTactile ? "bg-[#4338CA]" : "bg-[#F59E0B]"
                    )}
                  />
                </div>
                <span className="text-xs font-bold text-[#475569] tabular-nums">2/6</span>
              </div>

              {/* Content area designed to fit inside 390 x 844 without scrolling */}
              <div className="flex flex-1 flex-col justify-evenly gap-3 px-4 pb-3">
                {/* Mascot + Question */}
                <div className="flex items-center gap-3">
                  <DesignMascot variant={isTactile ? "noqta" : "shoa"} mood="curious" size={44} />
                  <div
                    className={cn(
                      "flex-1 px-3.5 py-2.5",
                      isTactile
                        ? "rounded-2xl border border-indigo-100 bg-white"
                        : "rounded-xl border-2 border-[#111827] bg-white"
                    )}
                  >
                    <p className="text-[11px] font-bold text-[#475569]">توقّع قبل المحاكاة</p>
                    <h2
                      data-testid="screen-question"
                      className="text-base font-bold leading-snug text-[#0F172A]"
                    >
                      كيف تتغيّر سرعة المظلي مع الزمن؟
                    </h2>
                  </div>
                </div>

                {/* Compact Figure */}
                <div
                  data-testid="screen-figure"
                  className={cn(
                    "flex h-[216px] items-center justify-center p-3",
                    isTactile
                      ? "rounded-2xl border border-indigo-100 bg-white"
                      : "rounded-xl border-2 border-[#111827] bg-white"
                  )}
                >
                  <ParachutistCompact pLen={46} fLen={24} showF={true} />
                  <div className="flex flex-col gap-1.5 ps-3 text-xs text-[#334155]">
                    <span className="font-bold text-[#0F172A]">سقوط شاقولي</span>
                    <span>تزداد مقاومة الهواء كلما زادت السرعة.</span>
                  </div>
                </div>

                {/* Choices */}
                <div
                  data-testid="screen-choices"
                  role="radiogroup"
                  aria-label="اختر منحنى السرعة"
                  className="grid grid-cols-3 gap-2"
                >
                  {(
                    [
                      { id: "linear", label: "تزيد بلا توقف" },
                      { id: "asym", label: "تثبت عند حد" },
                      { id: "down", label: "تنقص فوراً" },
                    ] as const
                  ).map((opt) => {
                    const active = prediction === opt.id
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setPrediction(opt.id)}
                        className={cn(
                          "flex flex-col items-center gap-1.5 p-2 text-center transition-transform duration-100 active:scale-[0.98]",
                          isTactile
                            ? active
                              ? "rounded-2xl border-2 border-[#4338CA] bg-indigo-50"
                              : "rounded-2xl border-2 border-slate-200 bg-white"
                            : active
                              ? "rounded-xl border-2 border-[#111827] bg-amber-50 shadow-[0_2px_0_#111827]"
                              : "rounded-xl border-2 border-slate-300 bg-white"
                        )}
                      >
                        <MiniCurve kind={opt.id} selected={active} />
                        <span className="text-[11px] font-bold leading-tight text-[#0F172A]">
                          {opt.label}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Fixed bottom CTA */}
              <div className="border-t border-slate-200 bg-white px-4 py-3">
                <button
                  type="button"
                  data-testid="primary-cta"
                  onClick={() => setScreen("explore")}
                  className={primaryBtnClass}
                >
                  تحقّق من توقّعك
                </button>
              </div>
            </div>
          )}

          {/* SCREEN 3: LESSON EXPLORE */}
          {screen === "explore" && (
            <div className="flex h-full flex-col">
              {/* Focus shell header */}
              <div className="flex items-center gap-3 px-4 py-3">
                <button
                  type="button"
                  aria-label="إغلاق الدرس"
                  onClick={() => setScreen("path")}
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0F172A]"
                >
                  <XIcon className="size-5" aria-hidden="true" />
                </button>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200" aria-label="تقدّم الدرس">
                  <div
                    className={cn(
                      "h-full w-3/6 rounded-full",
                      isTactile ? "bg-[#4338CA]" : "bg-[#F59E0B]"
                    )}
                  />
                </div>
                <span className="text-xs font-bold text-[#475569] tabular-nums">3/6</span>
              </div>

              <div className="flex flex-1 flex-col justify-evenly gap-3 px-4 pb-3">
                {/* Concise headline */}
                <div className="flex items-center gap-2.5">
                  <DesignMascot variant={isTactile ? "noqta" : "shoa"} mood="think" size={40} />
                  <div>
                    <p className="text-[11px] font-bold text-[#475569]">جرّب بنفسك</p>
                    <h2
                      data-testid="screen-question"
                      className="text-base font-bold leading-snug text-[#0F172A]"
                    >
                      غيّر مقاومة الهواء وراقب السرعة الحدية
                    </h2>
                  </div>
                </div>

                {/* Split figure: parachutist + v(t) curve */}
                <div
                  data-testid="screen-figure"
                  className={cn(
                    "grid h-[244px] grid-cols-12 gap-2 p-2.5",
                    isTactile
                      ? "rounded-2xl border border-indigo-100 bg-white"
                      : "rounded-xl border-2 border-[#111827] bg-white"
                  )}
                >
                  <div className="col-span-5 flex items-center justify-center">
                    <ParachutistCompact
                      pLen={44}
                      fLen={Math.min(44, Math.max(14, Math.round((dragK / 120) * 44)))}
                      showF={true}
                    />
                  </div>
                  <div className="col-span-7 flex items-center">
                    <ExploreVPlot k={dragK} />
                  </div>
                </div>

                {/* Single slider + crisp takeaway */}
                <div
                  data-testid="screen-choices"
                  className={cn(
                    "flex flex-col gap-2.5 p-3.5",
                    isTactile
                      ? "rounded-2xl border border-indigo-100 bg-white"
                      : "rounded-xl border-2 border-[#111827] bg-white"
                  )}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <label
                      htmlFor="design-k-slider"
                      className="inline-flex items-center gap-1.5 font-bold text-[#0F172A]"
                    >
                      <SlidersHorizontalIcon className="size-3.5" aria-hidden="true" />
                      <span>مقاومة الهواء</span>
                      <Formula tex="k" />
                    </label>
                    <span dir="ltr" className="font-bold text-[#4338CA] tabular-nums">
                      {formatNumber(dragK)} kg/s
                    </span>
                  </div>
                  <input
                    id="design-k-slider"
                    type="range"
                    min={40}
                    max={140}
                    step={5}
                    value={dragK}
                    onChange={(e) => setDragK(Number(e.target.value))}
                    className={cn(
                      "h-10 w-full",
                      isTactile ? "accent-[#4338CA]" : "accent-[#111827]"
                    )}
                  />
                  <p className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium leading-relaxed text-[#0F172A]">
                    عندما تصبح{" "}
                    <Formula tex={`v_{\\ell} = ${formatNumber(exploreDerived.v_lim.value)}\\,\\mathrm{m/s}`} />{" "}
                    يتساوى <Formula tex="f" /> مع <Formula tex="P" /> وينعدم التسارع.
                  </p>
                </div>
              </div>

              {/* Fixed bottom CTA */}
              <div className="border-t border-slate-200 bg-white px-4 py-3">
                <button
                  type="button"
                  data-testid="primary-cta"
                  onClick={() => setScreen("exercise")}
                  className={primaryBtnClass}
                >
                  متابعة
                </button>
              </div>
            </div>
          )}

          {/* SCREEN 4: CALM EXAM EXERCISE */}
          {screen === "exercise" && (
            <div className="flex h-full flex-col bg-[#FAFAF9]">
              {/* Calm exam shell header */}
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2.5">
                <button
                  type="button"
                  aria-label="إغلاق التمرين"
                  onClick={() => setScreen("path")}
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-[#1E293B]"
                >
                  <XIcon className="size-5" aria-hidden="true" />
                </button>
                <span className="text-xs font-semibold text-[#334155]">
                  تمرين تطبيقي · السقوط الشاقولي
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-[#1E293B] tabular-nums">
                  1 / 3
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-evenly gap-3 px-4 py-3">
                {/* Collapsible statement */}
                <div className="rounded-lg border border-slate-300 bg-white">
                  <button
                    type="button"
                    aria-expanded={statementOpen}
                    onClick={() => setStatementOpen((v) => !v)}
                    className="flex min-h-11 w-full items-center justify-between gap-2 px-3 text-start text-xs font-semibold text-[#1E293B]"
                  >
                    <span className="truncate">
                      المعطيات: <Formula tex={`m = ${formatNumber(e10.params.m)}\\,\\mathrm{kg}`} /> ·{" "}
                      <Formula tex={`g = ${formatNumber(e10.params.g)}\\,\\mathrm{m/s^2}`} />
                    </span>
                    {statementOpen ? (
                      <ChevronUpIcon className="size-4 shrink-0 text-slate-500" aria-hidden="true" />
                    ) : (
                      <ChevronDownIcon className="size-4 shrink-0 text-slate-500" aria-hidden="true" />
                    )}
                  </button>
                  {statementOpen && (
                    <p className="border-t border-slate-200 px-3 py-2 text-xs leading-relaxed text-[#334155]">
                      يسقط مظلي دون سرعة ابتدائية باحتكاك خطي <Formula tex={"f = k\\,v"} /> وتُهمل دافعة أرخميدس.
                    </p>
                  )}
                </div>

                {/* Current question always visible */}
                <div className="flex flex-col gap-1">
                  <h2
                    data-testid="screen-question"
                    className="text-base font-bold leading-snug text-[#0F172A]"
                  >
                    عيّن بيانياً قيمة السرعة الحدية للمظلي.
                  </h2>
                </div>

                {/* Exam millimetre paper plot */}
                <div
                  data-testid="screen-figure"
                  className="rounded-lg border border-slate-300 bg-exam-paper p-2"
                >
                  <ExerciseAVPlot />
                </div>

                {/* Answer input */}
                <div
                  data-testid="screen-choices"
                  dir="ltr"
                  className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2"
                >
                  <label
                    htmlFor="design-vl-input"
                    className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#0F172A]"
                  >
                    <Formula tex="v_{\ell}" />
                    <span>=</span>
                  </label>
                  <input
                    id="design-vl-input"
                    inputMode="decimal"
                    dir="ltr"
                    value={exerciseInput}
                    onChange={(e) => setExerciseInput(e.target.value)}
                    placeholder="0,0"
                    className="min-h-11 min-w-0 flex-1 rounded-md border border-slate-300 px-3 text-base font-semibold text-[#0F172A] tabular-nums focus:border-[#4338CA] focus:outline-none"
                  />
                  <Formula tex="\mathrm{m/s}" className="shrink-0 text-sm text-[#475569]" />
                </div>
              </div>

              {/* Fixed calm bottom CTA */}
              <div className="border-t border-slate-200 bg-white px-4 py-3">
                <button
                  type="button"
                  data-testid="primary-cta"
                  className={examBtnClass}
                >
                  تحقّق من الإجابة
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </DirectionProvider>
  )
}
