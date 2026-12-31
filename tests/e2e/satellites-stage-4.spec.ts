import { mkdirSync } from "node:fs"
import { resolve } from "node:path"
import { expect, test } from "@playwright/test"

import { ORBIT_EXAMS } from "../../src/lib/orbit-exams"

const OUT_DIR = resolve(process.cwd(), "docs/walkthroughs/satellites-stage-4")
const FORBIDDEN_CODE_PATTERN = /\b(F\d+|S\d+|P\d+|J\d+|E\d+)\b/

const VIEWPORTS = [
  { name: "360x640", width: 360, height: 640 },
  { name: "390x844", width: 390, height: 844 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "1366x650", width: 1366, height: 650 },
  { name: "1920x920", width: 1920, height: 920 },
] as const

const SCREENSHOT_SLUGS = new Set([
  "geostationary-earth-satellite",
  "solar-system-kepler-plot",
  "three-geostationary-conditions",
  "jupiter-orbit-typo-check",
  "alcomsat-ellipse-vs-circle",
  "alcomsat-v2-inverse-r",
])

test.describe("Satellites Stage 4 — 17 exam exercises", () => {
  test.setTimeout(180_000)

  test("path switcher shows 8 lessons and 17 exercises with zero قريباً", async ({ page }) => {
    mkdirSync(OUT_DIR, { recursive: true })
    await page.setViewportSize({ width: 1366, height: 650 })
    await page.goto("/mechanics/")
    await page.evaluate(() => document.fonts.ready)

    await page.getByRole("tab", { name: "الكواكب والأقمار" }).click()
    await expect(page.getByRole("heading", { name: "حركة الكواكب والأقمار" })).toBeVisible()
    const body = await page.locator("body").innerText()
    expect(body).toContain("8 دروس تفاعلية")
    expect(body).toContain("17 تمارين تطبيقية")
    expect(body).not.toContain("قريباً")
    expect(body).not.toMatch(FORBIDDEN_CODE_PATTERN)
    expect(body).not.toContain("المرحلة")

    await page.screenshot({ path: resolve(OUT_DIR, "path-orbits-complete.png"), fullPage: false })
  })

  test("all 17 orbit exams render cleanly with zero scroll across 5 viewports", async ({ page }) => {
    mkdirSync(OUT_DIR, { recursive: true })

    for (const ex of ORBIT_EXAMS) {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.goto(ex.href)
      await page.evaluate(() => document.fonts.ready)
      const text = await page.locator("body").innerText()
      expect(text, `${ex.slug} forbidden code`).not.toMatch(FORBIDDEN_CODE_PATTERN)
      expect(text, `${ex.slug} forbidden word`).not.toContain("المرحلة")

      if (SCREENSHOT_SLUGS.has(ex.slug)) {
        await page.waitForTimeout(100)
        await page.screenshot({ path: resolve(OUT_DIR, `${ex.slug}-390.png`), fullPage: false })
      }

      for (const vp of VIEWPORTS) {
        await page.setViewportSize({ width: vp.width, height: vp.height })
        const scroll = await page.evaluate(
          () => document.documentElement.scrollHeight - window.innerHeight
        )
        expect(scroll, `${ex.slug} scroll @ ${vp.name}`).toBeLessThanOrEqual(2)
      }
    }
  })
})
