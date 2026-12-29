import { useMemo, useState } from "react"

import { PlaneLabScene } from "@/components/design/PlaneLabScene"
import { GraphReader, type GraphPoint } from "@/components/inputs/GraphReader"
import {
  FORCE_UNIT_OPTIONS,
  MECHANICS_KEYPAD_CONFIG,
} from "@/components/inputs/keypad-config"
import { KeypadDisplayField, MathKeypad } from "@/components/inputs/MathKeypad"
import { AVPlotSvg } from "@/components/lesson/LessonFigures"
import { Formula } from "@/components/primitives/Formula"
import { DirectionProvider } from "@/components/ui/direction"
import { formatPlainNumber, parseNumber } from "@/engine/units"
import { cn } from "@/lib/utils"

type DemoTab = "keypad" | "reader" | "lab"

/**
 * Stage A showcase on /design/ for chapter «قوانين نيوتن والمستوي الأفقي والمائل».
 * - Keypad is demonstrated INSIDE a full calm exercise screen at 390×844 with zero page scroll (Amendment C).
 * - GraphReader hides coordinates while dragging and reveals them only after confirming (Amendment B).
 * - PlaneLabScene shows layered bench, static friction equilibrium (A), split-P toggle & f in N (D).
 */
export function PlaneStageAShowcase() {
  const [tab, setTab] = useState<DemoTab>("keypad")

  // Tab 1: Exercise + MathKeypad state
  const [keypadOpen, setKeypadOpen] = useState(false)
  const [typedValue, setTypedValue] = useState("")
  const [selectedUnit, setSelectedUnit] = useState<string | null>(null)
  const [keypadFeedback, setKeypadFeedback] = useState<string | null>(null)

  // Tab 2: GraphReader state
  const [readerPoint, setReaderPoint] = useState<GraphPoint>({ x: 2, y: 4 })
  const [readerConfirmed, setReaderConfirmed] = useState(false)

  const sampleCurve = useMemo<GraphPoint[]>(
    () => [
      { x: 0, y: 0 },
      { x: 1, y: 2.5 },
      { x: 2, y: 5 },
      { x: 3, y: 7.5 },
      { x: 4, y: 10 },
    ],
    []
  )

  function checkKeypadDemo() {
    const val = parseNumber(typedValue)
    if (val === null) {
      setKeypadFeedback("أدخل قيمة عددية أولاً.")
      return
    }
    setKeypadOpen(false)
    setKeypadFeedback(
      selectedUnit
        ? `تم تسجيل إجابتك: ${typedValue}`
        : `تم تسجيل القيمة (${typedValue}) — اختر وحدة قياس.`
    )
  }

  return (
    <DirectionProvider direction="rtl">
      <div className="grid h-dvh w-full grid-rows-[auto_minmax(0,1fr)] overflow-hidden bg-[#F4F7FC] text-base text-[#0F172A] dark:bg-[#0F172A] dark:text-slate-100">
        {/* Compact Stage A showcase switcher */}
        <nav
          aria-label="مكوّنات التصميم"
          className="flex items-center justify-center gap-1.5 border-b border-indigo-100 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
        >
          {(
            [
              { id: "keypad", label: "لوحة المفاتيح" },
              { id: "reader", label: "قارئ البيان" },
              { id: "lab", label: "مختبر المستوي" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={tab === item.id}
              onClick={() => setTab(item.id)}
              className={cn(
                "min-h-10 rounded-xl px-3.5 text-base font-bold transition-transform active:scale-95",
                tab === item.id
                  ? "bg-[#4338CA] text-white"
                  : "bg-slate-100 text-[#334155] dark:bg-slate-800 dark:text-slate-200"
              )}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Main 100dvh content area (zero page scroll) */}
        <main className="mx-auto flex h-full min-h-0 w-full max-w-[1100px] flex-col overflow-hidden p-3 sm:p-4">
          {/* TAB 1: FULL EXERCISE SCREEN + BOTTOM-DOCKED MATH KEYPAD (Amendment C) */}
          {tab === "keypad" && (
            <div className="mx-auto grid h-full min-h-0 w-full max-w-[1000px] grid-cols-1 grid-rows-[auto_minmax(0,1fr)_auto] gap-2.5 overflow-hidden rounded-2xl border-2 border-slate-300 bg-[#FAFAF9] p-3 text-[#0F172A] lg:grid-cols-2 lg:gap-x-6">
              <div className="col-span-full flex items-center justify-between gap-2 border-b border-slate-200 pb-2">
                <span className="text-base font-bold">تمرين تطبيقي · قوة الاحتكاك</span>
                <span className="rounded-full bg-slate-200 px-3 py-0.5 text-base font-bold tabular-nums">
                  1 من 3
                </span>
              </div>

              {/* Graph */}
              <div className="flex min-h-0 items-center justify-center overflow-hidden rounded-xl border border-slate-300 bg-exam-paper p-2 lg:col-start-2 lg:row-span-2 lg:row-start-2">
                <AVPlotSvg k={80} seed={0} />
              </div>

              {/* Question + Display Field */}
              <div className="flex min-h-0 shrink-0 flex-col justify-center gap-2 lg:col-start-1 lg:row-start-2">
                <h1 className="text-base font-bold leading-snug sm:text-lg">
                  احسب شدة قوة الاحتكاك المؤثرة على الصندوق أثناء الانزلاق.
                </h1>
                <KeypadDisplayField
                  symbolTex="f"
                  value={typedValue}
                  unitTex={FORCE_UNIT_OPTIONS.find((u) => u.id === selectedUnit)?.tex}
                  active={keypadOpen}
                  onActivate={() => setKeypadOpen((o) => !o)}
                />
                {keypadFeedback && (
                  <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-base font-semibold text-emerald-950">
                    {keypadFeedback}
                  </p>
                )}
              </div>

              {/* Bottom-docked Keypad + Submit CTA */}
              <div className="flex shrink-0 flex-col gap-2 lg:col-start-1 lg:row-start-3">
                <MathKeypad
                  config={MECHANICS_KEYPAD_CONFIG}
                  value={typedValue}
                  onChange={(next) => {
                    setTypedValue(next)
                    if (keypadFeedback) setKeypadFeedback(null)
                  }}
                  unitOptions={FORCE_UNIT_OPTIONS}
                  selectedUnit={selectedUnit}
                  onSelectUnit={setSelectedUnit}
                  open={keypadOpen}
                  onSubmit={checkKeypadDemo}
                  onClose={() => setKeypadOpen(false)}
                />
                <button
                  type="button"
                  data-testid="keypad-submit-btn"
                  onClick={checkKeypadDemo}
                  className="min-h-12 w-full rounded-xl border-2 border-[#111827] bg-[#111827] px-5 text-base font-bold text-white shadow-[0_3px_0_#111827] active:translate-y-[2px] active:shadow-[0_1px_0_#111827]"
                >
                  تحقّق من الإجابة
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: SNAPPING GRAPH READER (Amendment B) */}
          {tab === "reader" && (
            <div className="mx-auto grid h-full min-h-0 w-full max-w-[960px] grid-rows-[auto_minmax(0,1fr)_auto] gap-3 rounded-2xl border-2 border-slate-300 bg-[#FAFAF9] p-4 text-[#0F172A]">
              <div>
                <h1 className="text-lg font-bold">اسحب المؤشر لتحديد نقطة على المستقيم</h1>
                <p className="text-base text-[#475569]">
                  تظهر خطوط الإسقاط فقط أثناء السحب؛ وتُكشف الإحداثيات بعد التأكيد.
                </p>
              </div>

              <div className="flex min-h-0 items-center justify-center overflow-hidden">
                <GraphReader
                  points={sampleCurve}
                  xMax={4}
                  yMax={10}
                  xMajorStep={1}
                  yMajorStep={2}
                  xLabel="t"
                  yLabel="v"
                  xUnit="s"
                  yUnit="m/s"
                  confirmed={readerConfirmed}
                  onChangePoint={(pt) => {
                    setReaderPoint(pt)
                    if (readerConfirmed) setReaderConfirmed(false)
                  }}
                />
              </div>

              <div className="flex flex-col gap-2">
                {readerConfirmed && (
                  <p
                    data-testid="reader-result"
                    className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-center text-base font-bold text-[#312E81]"
                  >
                    الإحداثيات بعد التأكيد:{" "}
                    <Formula
                      tex={`t = ${formatPlainNumber(readerPoint.x, 3)}\\,\\mathrm{s} \\;;\\; v = ${formatPlainNumber(readerPoint.y, 3)}\\,\\mathrm{m/s}`}
                    />
                  </p>
                )}
                <button
                  type="button"
                  data-testid="reader-confirm-btn"
                  onClick={() => setReaderConfirmed(true)}
                  className="min-h-12 w-full rounded-xl border-2 border-[#111827] bg-[#111827] px-5 text-base font-bold text-white shadow-[0_3px_0_#111827] active:translate-y-[2px] active:shadow-[0_1px_0_#111827]"
                >
                  تأكيد القراءة
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: FIRST PLANE LAB SCENE (Amendments A & D) */}
          {tab === "lab" && <PlaneLabScene />}
        </main>
      </div>
    </DirectionProvider>
  )
}
