import { mkdirSync } from "node:fs"
import { resolve } from "node:path"
import { expect, test } from "@playwright/test"

const OUT_DIR = resolve(process.cwd(), "docs/walkthroughs/satellites-stage-3")
const FORBIDDEN_CODE_PATTERN = /\b(F\d+|S\d+|P\d+|J\d+|E\d+)\b/

const ORBIT_LESSONS = [
  "orbit-cannon",
  "universal-gravitation",
  "centripetal-acceleration",
  "orbital-speed",
  "kepler-third-law",
  "reference-frames",
  "geostationary",
  "kepler-first-second",
] as const

const VIEWPORTS = [
  { name: "360x640", width: 360, height: 640 },
  { name: "390x844", width: 390, height: 844 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "1366x650", width: 1366, height: 650 },
  { name: "1920x920", width: 1920, height: 920 },
] as const

test.describe("Satellites Stage 3", () => {
  test.setTimeout(180_000)

  test("path switcher unlocks all 8 orbit lessons + عالمي lab", async ({ page }) => {
    mkdirSync(OUT_DIR, { recursive: true })
    await page.setViewportSize({ width: 1366, height: 650 })
    await page.goto("/mechanics/")
    await page.evaluate(() => document.fonts.ready)

    await page.getByRole("tab", { name: "الكواكب والأقمار" }).click()
    await expect(page.getByRole("heading", { name: "حركة الكواكب والأقمار" })).toBeVisible()
    const body = await page.locator("body").innerText()
    expect(body).toContain("8 دروس تفاعلية")
    expect(body).not.toMatch(FORBIDDEN_CODE_PATTERN)
    expect(body).not.toContain("المرحلة")

    await page.screenshot({ path: resolve(OUT_DIR, "path-orbits-all-8.png"), fullPage: false })
  })

  test("all 8 orbit lessons have zero page scroll across all 5 viewports", async ({ page }) => {
    mkdirSync(OUT_DIR, { recursive: true })
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height })
      for (const slug of ORBIT_LESSONS) {
        await page.goto(`/mechanics/lessons/${slug}/`)
        await page.evaluate(() => document.fonts.ready)
        const scroll = await page.evaluate(
          () => document.documentElement.scrollHeight - window.innerHeight
        )
        expect(scroll, `${slug} scroll @ ${vp.name}`).toBeLessThanOrEqual(2)
      }
    }
  })

  test("screenshots every orbit lesson hook & explore screen @ 360x800", async ({ page }) => {
    mkdirSync(OUT_DIR, { recursive: true })
    await page.setViewportSize({ width: 360, height: 800 })

    for (const slug of ORBIT_LESSONS) {
      await page.goto(`/mechanics/lessons/${slug}/`)
      await page.evaluate(() => localStorage.removeItem("physic-bac-lessons-v1"))
      await page.goto(`/mechanics/lessons/${slug}/`)
      await page.evaluate(() => document.fonts.ready)

      const text = await page.locator("body").innerText()
      expect(text, `${slug} forbidden code`).not.toMatch(FORBIDDEN_CODE_PATTERN)
      expect(text, `${slug} forbidden word`).not.toContain("المرحلة")

      await page.screenshot({ path: resolve(OUT_DIR, `${slug}-s1.png`), fullPage: false })

      // Advance to screen 3 (explore) for L2..L8 to verify interactive figure & goal banner
      const cta = page.getByTestId("primary-cta")
      for (let guard = 0; guard < 12; guard++) {
        const header = await page.locator("header").innerText()
        if (header.includes("3 من 9")) break
        const radios = page.locator('[data-testid="screen-choices"] button[role="radio"]')
        const count = await radios.count()
        if (count > 0 && (await cta.isDisabled())) {
          await radios.nth(guard % count).click()
          await page.waitForTimeout(50)
        }
        await cta.click()
        await page.waitForTimeout(90)
        if ((await cta.innerText()).includes("جرّب مرة أخرى")) {
          await cta.click()
          await page.waitForTimeout(50)
          await radios.nth((guard + 1) % count).click()
          await page.waitForTimeout(50)
        }
      }
      await page.waitForTimeout(120)
      await page.screenshot({ path: resolve(OUT_DIR, `${slug}-s3.png`), fullPage: false })
    }
  })
})
