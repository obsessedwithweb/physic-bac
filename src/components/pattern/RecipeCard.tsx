import { CheckIcon, CopyIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"

interface RecipeCardProps {
  /** Kept optional for backwards compatibility; never shown to students. */
  patternId?: string
  titleAr: string
  steps: string[]
}

export function RecipeCard({ titleAr, steps }: RecipeCardProps) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    const text = [
      `بطاقة الخطوات: ${titleAr}`,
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
      data-testid="recipe-card"
      aria-label={`بطاقة الخطوات: ${titleAr}`}
      className="flex flex-col gap-2.5 rounded-2xl border border-indigo-100 bg-white p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-[#0F172A]">بطاقة الخطوات</h2>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleCopy}
          className="min-h-10 gap-1.5 rounded-xl px-3 text-base font-semibold active:scale-[0.97]"
        >
          {copied ? (
            <>
              <CheckIcon
                className="size-4 text-emerald-700"
                aria-hidden="true"
              />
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

      <ol className="flex flex-col gap-1.5 text-base text-[#0F172A]">
        {steps.map((line, i) => (
          <li key={i} className="flex items-start gap-2.5">
            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-base font-bold text-[#312E81] tabular-nums">
              {i + 1}
            </span>
            <span className="leading-snug">{line}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
