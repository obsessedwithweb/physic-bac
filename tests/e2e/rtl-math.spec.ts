import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"
import { mkdirSync } from "node:fs"

const SCREENSHOT_DIR = "test-results/phase0-screenshots"
mkdirSync(SCREENSHOT_DIR, { recursive: true })

async function assertNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth - window.innerWidth
  })
  expect(overflow).toBeLessThanOrEqual(1)
}

async function assertNoSeriousAxeViolations(page: Page, context: string) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze()

  const blocking = results.violations.filter(
    (v) => v.impact === "serious" || v.impact === "critical"
  )
  expect(
    blocking,
    `Axe violations (${context}): ${JSON.stringify(
      blocking.map((v) => ({
        id: v.id,
        impact: v.impact,
        help: v.help,
        nodes: v.nodes.map((n) => n.target),
      })),
      null,
      2
    )}`
  ).toEqual([])
}

test.describe("Phase 0 RTL, math, theme, and accessibility", () => {
  test("landing page renders mechanics chapter from chapter.yaml with Arabic font and zero overflow", async ({
    page,
  }, testInfo) => {
    const errors: string[] = []
    page.on("pageerror", (e) => errors.push(e.message))
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text())
    })

    await page.goto("/")
    await page.evaluate(() => document.fonts.ready)

    await expect(page.locator("html")).toHaveAttribute("lang", "ar")
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl")

    const mechanicsCard = page.locator('[data-chapter="mechanics"]')
    await expect(mechanicsCard).toBeVisible()
    await expect(mechanicsCard).toHaveAttribute("data-status", "available")
    await expect(mechanicsCard).toContainText("تطور جملة ميكانيكية")
    await expect(mechanicsCard).toContainText("دروس تفاعلية")
    await expect(mechanicsCard).toContainText("قريباً")

    const loadedFonts = await page.evaluate(() =>
      [...document.fonts]
        .filter((f) => f.status === "loaded")
        .map((f) => f.family.replace(/['"]/g, ""))
    )
    expect(loadedFonts).toContain("IBM Plex Sans Arabic")

    await assertNoHorizontalOverflow(page)
    await assertNoSeriousAxeViolations(
      page,
      `landing-light-${testInfo.project.name}`
    )

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/landing-light-${testInfo.project.name}.png`,
      fullPage: true,
    })

    // Switch to dark mode via keyboard on ThemeToggle
    const themeBtn = page.getByRole("button", { name: /تبديل إلى الوضع/ })
    await themeBtn.focus()
    await page.keyboard.press("Enter")
    await expect(page.locator("html")).toHaveClass(/dark/)
    await assertNoSeriousAxeViolations(
      page,
      `landing-dark-${testInfo.project.name}`
    )

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/landing-dark-${testInfo.project.name}.png`,
      fullPage: true,
    })

    // Reload preserves stored dark theme
    await page.reload()
    await expect(page.locator("html")).toHaveClass(/dark/)

    expect(errors).toEqual([])
  })

  test("rtl-check enforces LTR math, ordered negative SVG axis, and passes axe in both themes", async ({
    page,
  }, testInfo) => {
    const errors: string[] = []
    page.on("pageerror", (e) => errors.push(e.message))
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text())
    })

    await page.goto("/rtl-check/")
    await page.evaluate(() => document.fonts.ready)

    // Verify KaTeX direction & bidi isolation on every inline and display formula
    const mathStyles = await page.evaluate(() => {
      const nodes = [...document.querySelectorAll(".katex, .katex-display")]
      return nodes.map((el) => {
        const cs = getComputedStyle(el)
        return {
          cls: el.className,
          direction: cs.direction,
          unicodeBidi: cs.unicodeBidi,
        }
      })
    })
    expect(mathStyles.length).toBeGreaterThanOrEqual(4)
    for (const style of mathStyles) {
      expect(style.direction).toBe("ltr")
      expect(style.unicodeBidi).toBe("isolate")
    }

    // Verify SVG plot is LTR and negative ticks are ordered left-to-right
    const plotCheck = await page.evaluate(() => {
      const svg = document.querySelector("svg.plot")
      if (!svg) return null
      const ticks = ["-10", "-5", "0", "5", "10"].map((t) => {
        const el = svg.querySelector(`[data-tick="${t}"]`)
        if (!el) return null
        const rect = el.getBoundingClientRect()
        return { t, text: el.textContent, left: rect.left }
      })
      return {
        direction: getComputedStyle(svg).direction,
        ticks,
      }
    })
    expect(plotCheck).not.toBeNull()
    expect(plotCheck!.direction).toBe("ltr")
    const tickLefts = plotCheck!.ticks.map((item) => item!.left)
    expect(tickLefts[0]).toBeLessThan(tickLefts[1])
    expect(tickLefts[1]).toBeLessThan(tickLefts[2])
    expect(tickLefts[2]).toBeLessThan(tickLefts[3])
    expect(tickLefts[3]).toBeLessThan(tickLefts[4])
    expect(plotCheck!.ticks[1]!.text).toBe("-5")
    await expect(
      page.locator("svg.plot text").filter({ hasText: "المحور الموجب" })
    ).toHaveCount(1)
    await expect(page.locator("svg.plot line[stroke='#c2410c']")).toHaveCount(1)

    await assertNoHorizontalOverflow(page)
    await assertNoSeriousAxeViolations(
      page,
      `rtl-check-light-${testInfo.project.name}`
    )

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/rtl-check-light-${testInfo.project.name}.png`,
      fullPage: true,
    })

    // Dark theme check: exam paper remains light
    await page.getByRole("button", { name: /تبديل إلى الوضع/ }).click()
    await expect(page.locator("html")).toHaveClass(/dark/)
    await assertNoSeriousAxeViolations(
      page,
      `rtl-check-dark-${testInfo.project.name}`
    )

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/rtl-check-dark-${testInfo.project.name}.png`,
      fullPage: true,
    })

    expect(errors).toEqual([])
  })

  test("RTL overlays open cleanly without overflow at 360px and 1280px", async ({
    page,
  }, testInfo) => {
    await page.goto("/rtl-check/")

    // Wait for client:visible hydration when scrolled into view
    const overlayIsland = page.locator(
      'astro-island[component-export="RtlOverlayCheck"]'
    )
    await overlayIsland.scrollIntoViewIfNeeded()
    await expect(overlayIsland).not.toHaveAttribute("ssr", "")

    const selectTrigger = page.getByRole("combobox", { name: "اختيار المرجع" })
    await expect(selectTrigger).toContainText("المرجع السطحي الأرضي")

    // Popover
    await page.getByRole("button", { name: "فتح البطاقة" }).click()
    const popoverPopup = page.locator('[data-slot="popover-content"]')
    await expect(popoverPopup.getByText("تنبيه مرجعي")).toBeVisible()
    await page.waitForFunction(() => {
      const el = document.querySelector('[data-slot="popover-content"]')
      return el && getComputedStyle(el).opacity === "1"
    })
    await assertNoHorizontalOverflow(page)
    await page.screenshot({
      path: `${SCREENSHOT_DIR}/overlay-popover-${testInfo.project.name}.png`,
    })
    await page.keyboard.press("Escape")

    // Tooltip
    const tooltipTrigger = page.getByRole("button", { name: "تلميح سريع" })
    await tooltipTrigger.focus()
    await expect(page.getByText("الوحدة الدولية للسرعة هي m/s")).toBeVisible()
    await assertNoHorizontalOverflow(page)
    await page.keyboard.press("Escape")

    // Select
    await selectTrigger.click()
    await expect(
      page.getByRole("option", { name: "المرجع الجيومركزي" })
    ).toBeVisible()
    await page.waitForFunction(() => {
      const el = document.querySelector('[data-slot="select-content"]')
      return el && getComputedStyle(el).opacity === "1"
    })
    await assertNoHorizontalOverflow(page)
    await page.screenshot({
      path: `${SCREENSHOT_DIR}/overlay-select-${testInfo.project.name}.png`,
    })
    await page.getByRole("option", { name: "المرجع الجيومركزي" }).click()

    // Sheet
    await page.getByRole("button", { name: "فتح اللوحة" }).click()
    const sheetPopup = page.locator('[data-slot="sheet-content"]')
    await expect(sheetPopup.getByText("قائمة الأنماط")).toBeVisible()
    await page.waitForFunction(() => {
      const el = document.querySelector('[data-slot="sheet-content"]')
      if (!el) return false
      const cs = getComputedStyle(el)
      return cs.opacity === "1" && cs.transform === "none"
    })
    await assertNoHorizontalOverflow(page)
    await page.screenshot({
      path: `${SCREENSHOT_DIR}/overlay-sheet-${testInfo.project.name}.png`,
    })
    await page.keyboard.press("Escape")
  })

  test("works when localStorage throws and honors prefers-reduced-motion", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 360, height: 800 },
      reducedMotion: "reduce",
    })
    const page = await context.newPage()
    const errors: string[] = []
    page.on("pageerror", (e) => errors.push(e.message))

    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new Error("SecurityError: blocked")
        },
      })
    })

    await page.goto("/")
    await expect(page.locator('[data-chapter="mechanics"]')).toBeVisible()

    const themeBtn = page.getByRole("button", { name: /تبديل إلى الوضع/ })
    await themeBtn.click()
    await expect(page.locator("html")).toHaveClass(/dark/)

    const reducedDuration = await page.evaluate(() => {
      const btn = document.querySelector("button")
      return btn ? getComputedStyle(btn).transitionDuration : ""
    })
    expect(reducedDuration).toMatch(/0\.00001s|1e-05s|0s/)
    expect(errors).toEqual([])

    await context.close()
  })
})
