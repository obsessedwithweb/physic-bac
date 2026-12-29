import { LightbulbIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

const HINT_TITLES: [string, string, string, string] = [
  "أين أنظر؟",
  "ما القاعدة؟",
  "السطر الأول",
  "الخطوة كاملة",
]

interface HintLadderProps {
  hints: [string, string, string, string]
  revealedCount: number
  onRevealNext: () => void
  disabled?: boolean
}

export function HintLadder({
  hints,
  revealedCount,
  onRevealNext,
  disabled = false,
}: HintLadderProps) {
  const canReveal = !disabled && revealedCount < hints.length

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          data-testid="hint-ladder-btn"
          onClick={onRevealNext}
          disabled={!canReveal}
          className="min-h-11 gap-2 rounded-xl border-slate-300 bg-white px-3.5 text-base font-semibold text-[#111827] active:scale-[0.97]"
        >
          <LightbulbIcon className="size-4 text-[#4338CA]" aria-hidden="true" />
          <span>
            {revealedCount === 0
              ? "أظهر تلميحاً"
              : revealedCount < hints.length
                ? `التلميح التالي (${revealedCount} من 4)`
                : "ظهرت كل التلميحات"}
          </span>
        </Button>
      </div>

      {revealedCount > 0 && (
        <ol
          data-testid="hint-ladder-list"
          className="flex max-h-36 flex-col gap-2 overflow-y-auto rounded-xl border border-indigo-200 bg-indigo-50/60 p-3 text-base"
        >
          {hints.slice(0, revealedCount).map((text, idx) => (
            <li key={idx} className="flex flex-col gap-0.5">
              <span className="text-base font-bold text-[#312E81]">
                {idx + 1}. {HINT_TITLES[idx]}
              </span>
              <span className="leading-snug text-[#0F172A]">{text}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
