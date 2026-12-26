import { CheckIcon, CopyIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"

interface RecipeCardProps {
  patternId: string
  titleAr: string
  steps: string[]
}

export function RecipeCard({ patternId, titleAr, steps }: RecipeCardProps) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    const text = [
      `بطاقة الخطوات — ${patternId}: ${titleAr}`,
      ...steps.map((s, i) => `${i + 1}. ${s}`),
    ].join("\n")
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard may be blocked in insecure contexts.
    }
  }

  return (
    <section
      aria-label={`بطاقة الخطوات للنمط ${patternId}`}
      className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-foreground">
          بطاقة الخطوات ({patternId})
        </h3>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleCopy}
          className="min-h-11 gap-1.5 rounded-md px-3 active:scale-[0.97]"
        >
          {copied ? (
            <>
              <CheckIcon className="size-4 text-vec-v" aria-hidden="true" />
              <span>تم النسخ</span>
            </>
          ) : (
            <>
              <CopyIcon className="size-4" aria-hidden="true" />
              <span>نسخ البطاقة</span>
            </>
          )}
        </Button>
      </div>

      <ol className="flex flex-col gap-2 text-sm text-foreground">
        {steps.map((line, i) => (
          <li key={i} className="flex items-start gap-2.5">
            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-sm bg-primary/10 text-xs font-bold text-primary tabular-nums">
              {i + 1}
            </span>
            <span className="leading-relaxed">{line}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
