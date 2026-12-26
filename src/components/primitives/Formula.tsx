import katex from "katex"
import { useMemo } from "react"

import { cn } from "@/lib/utils"

interface FormulaProps {
  tex: string
  display?: boolean
  className?: string
}

export function Formula({ tex, display = false, className }: FormulaProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        displayMode: display,
        throwOnError: false,
        strict: "ignore",
      })
    } catch {
      return tex
    }
  }, [tex, display])

  if (display) {
    return (
      <div
        dir="ltr"
        className={cn(
          "katex-display my-1 overflow-x-auto overflow-y-hidden text-center",
          className
        )}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    )
  }

  return (
    <span
      dir="ltr"
      className={cn("katex inline-block align-baseline", className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
