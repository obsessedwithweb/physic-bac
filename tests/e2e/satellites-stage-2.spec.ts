import { mkdirSync } from "node:fs"
import { resolve } from "node:path"
import { expect, test } from "@playwright/test"

const OUT_DIR = resolve(process.cwd(), "docs/walkthroughs/satellites-stage-2")
const FORBIDDEN_CODE_PATTERN = /\b(F\d+|S\d+|P\d+|J\d+|E\d+)\b/

const VIEWPORTS = [
  { name: "360x640", width: 360, height: 640 },
  { name: "390x844", width: 390, height: 844 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "1366x650", width: 1366, height: 650 },
  { name: "1920x920", width: 1920, height: 920 },
] as const

test.describe("Satellites Stage 2", () => {
  test.setTimeout(120_000)

  test("path switcher exposes orbits tab and عالمي lab with zero forbidden codes", async ({
    page,
  }) => {
    mkdirSync(OUT_DIR, { recursive: true })
    await page.setViewportSize({ width: 1366, height: 650 })
    await page.goto("/mechanics/")
    await page.evaluate(() => document.fonts.ready)

    await expect(page.getByTestId("open-orbits-lab-link")).toBeVisible()
    await page.getByRole("tab", { name: "الكواكب والأقمار" }).click()
    await expect(
      page.getByRole("heading", { name: "حركة الكواكب والأقمار" })
    ).toBeVisible()

    const text = await page.locator("body").innerText()
    expect(text).not.toMatch(FORBIDDEN_CODE_PATTERN)
    expect(text).not.toContain("المرحلة")

    await page.screenshot({
      path: resolve(OUT_DIR, "path-orbits-1366x650.png"),
      fullPage: false,
    })
  })

  test("عالمي lab & orbit-cannon lesson have zero page scroll across all 5 viewports", async ({
    page,
  }) => {
    mkdirSync(OUT_DIR, { recursive: true })

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height })

      // Free lab
      await page.goto("/mechanics/labs/orbits/")
      await page.evaluate(() => document.fonts.ready)
      const labScroll = await page.evaluate(
        () => document.documentElement.scrollHeight - window.innerHeight
      )
      expect(labScroll, `lab scroll @ ${vp.name}`).toBeLessThanOrEqual(2)
      const labText = await page.locator("body").innerText()
      expect(labText, `lab clean text @ ${vp.name}`).not.toMatch(
        FORBIDDEN_CODE_PATTERN
      )

      // Lesson 1
      await page.goto("/mechanics/lessons/orbit-cannon/")
      await page.evaluate(() => document.fonts.ready)
      const lessonScroll = await page.evaluate(
        () => document.documentElement.scrollHeight - window.innerHeight
      )
      expect(lessonScroll, `lesson scroll @ ${vp.name}`).toBeLessThanOrEqual(2)

      if (vp.name === "390x844" || vp.name === "1366x650") {
        await page.goto("/mechanics/labs/orbits/")
        await page.evaluate(() => document.fonts.ready)
        await page.waitForTimeout(150)
        await page.screenshot({
          path: resolve(OUT_DIR, `lab-orbits-${vp.name}.png`),
          fullPage: false,
        })
      }
    }
  })

  test("walks all 9 screens of orbit-cannon lesson @ 360x800 and screenshots key screens", async ({
    page,
  }) => {
    mkdirSync(OUT_DIR, { recursive: true })
    await page.setViewportSize({ width: 360, height: 800 })
    await page.goto("/mechanics/lessons/orbit-cannon/")
    await page.evaluate(() => {
      localStorage.removeItem("physic-bac-lessons-v1")
    })
    await page.goto("/mechanics/lessons/orbit-cannon/")
    await page.evaluate(() => document.fonts.ready)

    for (let s = 1; s <= 9; s++) {
      await page.waitForTimeout(150)
      const text = await page.locator("body").innerText()
      expect(text, `screen ${s} forbidden code`).not.toMatch(
        FORBIDDEN_CODE_PATTERN
      )
      expect(text, `screen ${s} forbidden word`).not.toContain("المرحلة")
      await page.screenshot({
        path: resolve(OUT_DIR, `orbit-cannon-s${s}.png`),
        fullPage: false,
      })
      if (s === 9) break

      const targetBadge = `${s + 1} من 9`
      const cta = page.getByTestId("primary-cta")
      for (let guard = 0; guard < 10; guard++) {
        const header = await page.locator("header").innerText()
        if (header.includes(targetBadge)) break
        const radios = page.locator(
          '[data-testid="screen-choices"] button[role="radio"]'
        )
        const count = await radios.count()
        if (count > 0 && (await cta.isDisabled())) {
          await radios.nth(guard % count).click()
          await page.waitForTimeout(60)
        }
        await cta.click()
        await page.waitForTimeout(100)
        if ((await cta.innerText()).includes("جرّب مرة أخرى")) {
          await cta.click()
          await page.waitForTimeout(60)
          await radios.nth((guard + 1) % count).click()
          await page.waitForTimeout(60)
        }
      }
    }
  })
})
