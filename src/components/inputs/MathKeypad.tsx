import { DeleteIcon, EraserIcon } from "lucide-react"
import { useEffect } from "react"

import {
  applyKeypadKey,
  toPreviewTex,
  type KeypadConfig,
  type KeypadKey,
  type UnitOption,
} from "@/components/inputs/keypad-config"
import { Formula } from "@/components/primitives/Formula"
import { cn } from "@/lib/utils"

interface MathKeypadProps {
  config: KeypadConfig
  value: string
  onChange: (next: string) => void
  selectedUnit?: string | null
  onSelectUnit?: (unitId: string) => void
  unitOptions?: UnitOption[]
  open: boolean
  onSubmit?: () => void
  onClose?: () => void
  className?: string
}

const DIGIT_ROWS: KeypadKey[][] = [
  ["7", "8", "9"],
  ["4", "5", "6"],
  ["1", "2", "3"],
  ["-", "0", ","],
]

/**
 * Config-driven touch keypad fixed inside the bottom action area.
 * - Never focuses a native <input>, so the phone keyboard never opens.
 * - Supports physical keyboard input while open.
 * - Keys are fixed per chapter (never derived from the expected answer).
 */
export function MathKeypad({
  config,
  value,
  onChange,
  selectedUnit = null,
  onSelectUnit,
  unitOptions,
  open,
  onSubmit,
  onClose,
  className,
}: MathKeypadProps) {
  useEffect(() => {
    if (!open) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key >= "0" && e.key <= "9") {
        e.preventDefault()
        onChange(applyKeypadKey(value, e.key as KeypadKey))
      } else if ((e.key === "." || e.key === ",") && config.allowDecimal) {
        e.preventDefault()
        onChange(applyKeypadKey(value, ","))
      } else if (e.key === "-" && config.allowNegative) {
        e.preventDefault()
        onChange(applyKeypadKey(value, "-"))
      } else if (
        (e.key === "e" || e.key === "E" || e.key === "^") &&
        config.allowSciNotation
      ) {
        e.preventDefault()
        onChange(applyKeypadKey(value, "×10^"))
      } else if (e.key === "Backspace") {
        e.preventDefault()
        onChange(applyKeypadKey(value, "BACKSPACE"))
      } else if (e.key === "Delete") {
        e.preventDefault()
        onChange(applyKeypadKey(value, "CLEAR"))
      } else if (e.key === "Enter" && onSubmit) {
        e.preventDefault()
        onSubmit()
      } else if (e.key === "Escape" && onClose) {
        e.preventDefault()
        onClose()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, value, config, onChange, onSubmit, onClose])

  if (!open) return null

  const units = unitOptions ?? config.unitOptions ?? []
  const press = (k: KeypadKey) => onChange(applyKeypadKey(value, k))

  return (
    <div
      data-testid="math-keypad"
      className={cn(
        "flex flex-col gap-2 rounded-2xl border-2 border-[#111827] bg-white p-2.5 shadow-[0_-4px_18px_rgba(15,23,42,0.08)]",
        className
      )}
    >
      {/* Unit chips with plausible distractors */}
      {units.length > 0 && onSelectUnit && (
        <div
          role="radiogroup"
          aria-label="اختر الوحدة"
          className="flex flex-wrap items-center gap-1"
        >
          <span className="me-0.5 text-sm font-semibold text-[#475569]">
            الوحدة:
          </span>
          {units.map((u) => {
            const active = selectedUnit === u.id
            return (
              <button
                key={u.id}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={u.labelAr}
                onClick={() => onSelectUnit(u.id)}
                className={cn(
                  "inline-flex min-h-9 items-center justify-center rounded-lg border-2 px-2 text-base font-semibold transition-transform active:scale-95",
                  active
                    ? "border-[#111827] bg-[#111827] text-white"
                    : "border-slate-300 bg-slate-50 text-[#0F172A]"
                )}
              >
                <Formula tex={u.tex} />
              </button>
            )
          })}
        </div>
      )}

      {/* 4-column LTR tactile keypad grid */}
      <div dir="ltr" className="grid grid-cols-4 gap-1.5">
        <div className="col-span-3 grid grid-cols-3 gap-1.5">
          {DIGIT_ROWS.flat().map((k) => {
            const disabled =
              (k === "-" && !config.allowNegative) ||
              (k === "," && !config.allowDecimal)
            return (
              <button
                key={k}
                type="button"
                disabled={disabled}
                data-key={k}
                onClick={() => press(k)}
                className={cn(
                  "flex min-h-11 items-center justify-center rounded-xl border border-b-2 border-slate-300 bg-[#F4F7FC] text-lg font-bold text-[#0F172A] tabular-nums transition-transform active:translate-y-[1px] active:border-b",
                  disabled && "opacity-40"
                )}
              >
                {k === "-" ? "±" : k}
              </button>
            )
          })}
        </div>

        {/* Right action column */}
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            data-key="BACKSPACE"
            aria-label="حذف"
            onClick={() => press("BACKSPACE")}
            className="flex min-h-11 items-center justify-center rounded-xl border border-b-2 border-slate-300 bg-slate-100 text-[#0F172A] active:translate-y-[1px]"
          >
            <DeleteIcon className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            data-key="CLEAR"
            aria-label="مسح الكل"
            onClick={() => press("CLEAR")}
            className="flex min-h-11 items-center justify-center rounded-xl border border-b-2 border-slate-300 bg-slate-100 text-[#0F172A] active:translate-y-[1px]"
          >
            <EraserIcon className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            data-key="×10^"
            aria-label="إدراج ضرب عشرة أس"
            disabled={!config.allowSciNotation}
            onClick={() => press("×10^")}
            className={cn(
              "flex min-h-11 flex-1 items-center justify-center rounded-xl border border-b-2 border-indigo-300 bg-indigo-50 px-1 text-base font-bold text-[#312E81] active:translate-y-[1px]",
              !config.allowSciNotation && "opacity-40"
            )}
          >
            <Formula tex="\times 10^{n}" />
          </button>
        </div>
      </div>
    </div>
  )
}

interface KeypadDisplayFieldProps {
  symbolTex: string
  value: string
  unitTex?: string | null
  active: boolean
  onActivate: () => void
  placeholder?: string
}

/**
 * Non-native read-only math display that opens MathKeypad without triggering the OS keyboard.
 */
export function KeypadDisplayField({
  symbolTex,
  value,
  unitTex,
  active,
  onActivate,
  placeholder = "اضغط لإدخال القيمة",
}: KeypadDisplayFieldProps) {
  const preview = toPreviewTex(value)
  return (
    <button
      type="button"
      role="textbox"
      aria-readonly="true"
      aria-label="حقل إدخال القيمة العددية"
      data-testid="keypad-display"
      dir="ltr"
      onClick={onActivate}
      className={cn(
        "flex min-h-12 w-full items-center gap-2 rounded-xl border-2 bg-white px-3 py-2 text-start transition-colors",
        active ? "border-[#4338CA] ring-2 ring-indigo-100" : "border-slate-300"
      )}
    >
      <span className="flex shrink-0 items-center gap-1 text-base font-semibold text-[#0F172A]">
        <Formula tex={symbolTex} />
        <span>=</span>
      </span>
      <span className="flex min-w-0 flex-1 items-center justify-center text-base font-semibold text-[#0F172A] tabular-nums">
        {preview ? (
          <Formula tex={preview} />
        ) : (
          <span dir="rtl" className="text-base font-normal text-slate-500">
            {placeholder}
          </span>
        )}
      </span>
      {unitTex && (
        <Formula tex={unitTex} className="shrink-0 text-base text-[#475569]" />
      )}
    </button>
  )
}
