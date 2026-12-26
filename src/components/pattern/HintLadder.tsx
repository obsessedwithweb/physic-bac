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
          onClick={onRevealNext}
          disabled={!canReveal}
          className="min-h-11 gap-2 rounded-md px-3.5 active:scale-[0.97]"
        >
          <LightbulbIcon className="size-4 text-primary" aria-hidden="true" />
          <span>
            {revealedCount === 0
              ? "أظهر تلميحاً"
              : revealedCount < hints.length
                ? `التلميح التالي (${revealedCount}/4)`
                : "ظهرت كل التلميحات"}
          </span>
        </Button>
      </div>

      {revealedCount > 0 && (
        <ol className="flex flex-col gap-2 rounded-md border border-primary/30 bg-primary/5 p-3 text-sm">
          {hints.slice(0, revealedCount).map((text, idx) => (
            <li key={idx} className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-primary">
                {idx + 1}. {HINT_TITLES[idx]}
              </span>
              <span className="text-foreground">{text}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
