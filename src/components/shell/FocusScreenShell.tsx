import { XIcon } from "lucide-react"
import type { ReactNode } from "react"

import { DirectionProvider } from "@/components/ui/direction"
import { cn } from "@/lib/utils"

export interface FocusScreenShellProps {
  variant: "lesson" | "exam"
  closeHref?: string
  onClose?: () => void
  closeLabel?: string
  /** Current 1-based step index */
  step: number
  /** Total steps in the lesson or exercise */
  totalSteps: number
  /** Optional short label shown on exam header */
  headerLabel?: string
  /** Optional figure node (scales to remaining height) */
  figure?: ReactNode
  /** Main question, statement, choices, input, and feedback */
  children: ReactNode
  /** Single primary action button (rendered once in DOM) */
  action: ReactNode
}

/**
 * Shared 100dvh focus shell for every lesson and exam exercise screen.
 * - Mobile / tablet (<1024px): auto header, 1fr min-h-0 content (scrolls only if tight), auto bottom CTA.
 * - Desktop (>=1024px): centered max-w-[1100px] 2-column grid with figure on one side
 *   and question + choices + action button on the other.
 * - Enforces minimum 16px base text and zero page scroll.
 */
export function FocusScreenShell({
  variant,
  closeHref = "/mechanics/",
  onClose,
  closeLabel = "إغلاق والعودة إلى المسار",
  step,
  totalSteps,
  headerLabel,
  figure,
  children,
  action,
}: FocusScreenShellProps) {
  const isLesson = variant === "lesson"
  const safeTotal = Math.max(1, totalSteps)
  const clampedStep = Math.min(safeTotal, Math.max(1, step))
  const progressPct = Math.round((clampedStep / safeTotal) * 100)

  return (
    <DirectionProvider direction="rtl">
      <div
        data-testid="focus-shell"
        data-variant={variant}
        className={cn(
          "grid h-dvh w-full overflow-hidden text-base text-[#0F172A]",
          isLesson ? "bg-[#F4F7FC]" : "bg-[#FAFAF9]"
        )}
      >
        <div
          className={cn(
            "mx-auto grid h-full min-h-0 w-full max-w-[1100px] grid-cols-1 grid-rows-[auto_minmax(0,1fr)_auto]",
            figure
              ? "lg:grid-cols-[minmax(0,0.98fr)_minmax(0,1.02fr)] lg:gap-x-8"
              : "lg:max-w-[720px]"
          )}
        >
          {/* Row 1: Progress header */}
          <header
            className={cn(
              "col-span-full flex items-center gap-3 px-4 py-2.5 sm:px-6 lg:py-3",
              !isLesson && "border-b border-slate-200 bg-white/90"
            )}
          >
            {onClose ? (
              <button
                type="button"
                aria-label={closeLabel}
                onClick={onClose}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white text-[#0F172A] transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA] active:scale-95"
              >
                <XIcon className="size-5" aria-hidden="true" />
              </button>
            ) : (
              <a
                href={closeHref}
                aria-label={closeLabel}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white text-[#0F172A] transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA] active:scale-95"
              >
                <XIcon className="size-5" aria-hidden="true" />
              </a>
            )}

            {isLesson ? (
              <div
                role="progressbar"
                aria-label="تقدّم الدرس"
                aria-valuemin={1}
                aria-valuemax={safeTotal}
                aria-valuenow={clampedStep}
                className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200"
              >
                <div
                  className="h-full rounded-full bg-[#4338CA] transition-[width] duration-200"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            ) : (
              <p className="min-w-0 flex-1 truncate text-center text-base font-semibold text-[#1E293B]">
                {headerLabel ?? "تمرين تطبيقي"}
              </p>
            )}

            <span
              className={cn(
                "shrink-0 rounded-full px-3 py-1 text-base font-bold tabular-nums",
                isLesson
                  ? "bg-indigo-50 text-[#312E81]"
                  : "bg-slate-200/80 text-[#0F172A]"
              )}
            >
              {clampedStep} من {safeTotal}
            </span>
          </header>

          {/* Row 2 (mobile): single scrollable content region containing figure + interaction.
              Desktop (>=1024px): display:contents splits figure (col 2, row 2..3) & children (col 1, row 2). */}
          <main
            data-testid="focus-content"
            className={cn(
              "flex min-h-0 flex-col gap-3 overflow-y-auto px-4 py-2 sm:px-6 lg:contents"
            )}
          >
            {figure && (
              <div
                data-testid="screen-figure"
                className={cn(
                  "flex min-h-0 flex-1 items-center justify-center overflow-hidden p-2 lg:col-start-2 lg:row-span-2 lg:row-start-2 lg:my-4 lg:me-6 lg:h-[calc(100%-2rem)] lg:p-4",
                  isLesson
                    ? "rounded-2xl border border-indigo-100 bg-white"
                    : "rounded-xl border-2 border-[#111827] bg-white"
                )}
              >
                {figure}
              </div>
            )}

            <div
              className={cn(
                "flex shrink-0 flex-col gap-3",
                figure
                  ? "lg:col-start-1 lg:row-start-2 lg:min-h-0 lg:justify-center lg:self-center lg:overflow-y-auto lg:py-4 lg:ps-6"
                  : "my-auto w-full py-2 lg:col-start-1 lg:row-start-2 lg:px-6"
              )}
            >
              {children}
            </div>
          </main>

          {/* Row 3: Action button (fixed bottom on mobile, under choices in col 1 on desktop) */}
          <footer
            className={cn(
              "shrink-0 border-t px-4 py-3 sm:px-6 lg:border-t-0 lg:bg-transparent lg:pt-2 lg:pb-6",
              isLesson
                ? "border-indigo-100 bg-white/95"
                : "border-slate-200 bg-white/95",
              figure &&
                "lg:col-start-1 lg:row-start-3 lg:self-end lg:ps-6 lg:pe-0"
            )}
          >
            {action}
          </footer>
        </div>
      </div>
    </DirectionProvider>
  )
}
