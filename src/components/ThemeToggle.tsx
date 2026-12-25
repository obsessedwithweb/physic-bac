import { useSyncExternalStore } from "react"
import { MoonIcon, SunIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DirectionProvider } from "@/components/ui/direction"

const STORAGE_KEY = "physic-bac-theme"

type Theme = "light" | "dark"

const listeners = new Set<() => void>()

function writeStoredTheme(theme: Theme) {
  try {
    window.localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Storage may be blocked in private or sandboxed contexts.
  }
}

function subscribe(callback: () => void) {
  listeners.add(callback)
  const observer = new MutationObserver(callback)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  })
  return () => {
    listeners.delete(callback)
    observer.disconnect()
  }
}

function getSnapshot(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light"
}

function getServerSnapshot(): Theme {
  return "light"
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  function toggleTheme() {
    const next: Theme = theme === "dark" ? "light" : "dark"
    document.documentElement.classList.toggle("dark", next === "dark")
    writeStoredTheme(next)
    for (const listener of listeners) {
      listener()
    }
  }

  const label =
    theme === "dark" ? "تبديل إلى الوضع الفاتح" : "تبديل إلى الوضع الداكن"

  return (
    <DirectionProvider direction="rtl">
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={toggleTheme}
        aria-label={label}
        aria-pressed={theme === "dark"}
        title={label}
        className="size-11 shrink-0 active:scale-[0.97]"
      >
        <SunIcon className="hidden size-5 dark:block" aria-hidden="true" />
        <MoonIcon className="block size-5 dark:hidden" aria-hidden="true" />
      </Button>
    </DirectionProvider>
  )
}
