import { expect, test, type Page } from "@playwright/test"
import { mkdirSync } from "node:fs"

const OUT_DIR = "docs/walkthroughs/stage-a-audit"
mkdirSync(OUT_DIR, { recursive: true })

const FORBIDDEN_CODE_PATTERN = /\b(F\d+|S\d+|P\d+|J\d+|E\d+)\b/

async function assertInViewport(page: Page, selector: string, label: string) {
  const box = await page.locator(selector).boundingBox()
  expect(box, `${label} should be visible`).not.toBeNull()
  expect(box!.y, `${label} top should be >= 0`).toBeGreaterThanOrEqual(-1)
  expect(box!.y + box!.height, `${label} bottom should fit inside 844px`).toBeLessThanOrEqual(845)
}

test.describe("Stage A 390x844 audit and /design/ exploration", () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test("captures current production screens at 390x844", async ({ page }) => {
    await page.goto("/")
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: `${OUT_DIR}/current-home-390.png`, fullPage: true })

    await page.goto("/mechanics/")
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: `${OUT_DIR}/current-mechanics-390.png`, fullPage: true })

    await page.goto("/mechanics/exams/E10/")
    await page.locator('astro-island[component-export="E10Workbench"]').scrollIntoViewIfNeeded()
    await page.waitForTimeout(300)
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: `${OUT_DIR}/current-e10-390.png`, fullPage: true })
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.screenshot({ path: `${OUT_DIR}/current-e10-fold-390.png`, fullPage: false })

    // Confirm rtl-check link is gone from production navigation
    await page.goto("/")
    await expect(page.locator('header nav a[href="/rtl-check/"]')).toHaveCount(0)
  })

  test("verifies /design/ screens in both visual styles at 390x844", async ({ page }) => {
    const errors: string[] = []
    page.on("pageerror", (e) => errors.push(e.message))
    page.on("response", (res) => {
      if (res.status() >= 400) errors.push(`${res.status()} ${res.url()}`)
    })
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text())
    })

    await page.goto("/design/")
    await page.evaluate(() => document.fonts.ready)

    const styles = [
      { id: "tactile", label: "تفاعلي بارز" },
      { id: "studio", label: "مرسم واضح" },
    ] as const
    const screens = [
      { id: "path", label: "المسار" },
      { id: "predict", label: "توقّع" },
      { id: "explore", label: "جرّب" },
      { id: "exercise", label: "تمرين" },
    ] as const

    for (const s of styles) {
      await page.getByRole("button", { name: s.label, exact: true }).click()
      for (const sc of screens) {
        await page.getByRole("button", { name: sc.label, exact: true }).click()

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth
        )
        expect(overflow, `No overflow for ${s.id}/${sc.id}`).toBeLessThanOrEqual(1)

        // No internal codes or build phases visible inside the phone canvas
        const canvasText = await page.getByTestId("phone-canvas").innerText()
        expect(canvasText, `No internal code in ${s.id}/${sc.id}`).not.toMatch(FORBIDDEN_CODE_PATTERN)
        expect(canvasText, `No build phase label in ${s.id}/${sc.id}`).not.toContain("المرحلة")

        // Every KaTeX formula must be LTR isolated
        const mathStyles = await page.evaluate(() =>
          [...document.querySelectorAll(".katex")].map((el) => {
            const cs = getComputedStyle(el)
            return { direction: cs.direction, unicodeBidi: cs.unicodeBidi }
          })
        )
        for (const ms of mathStyles) {
          expect(ms.direction).toBe("ltr")
          expect(ms.unicodeBidi).toBe("isolate")
        }

        // Interaction screens must keep question, figure, choices, and CTA in view
        if (sc.id !== "path") {
          await assertInViewport(page, '[data-testid="screen-question"]', `${s.id}/${sc.id} question`)
          await assertInViewport(page, '[data-testid="screen-figure"]', `${s.id}/${sc.id} figure`)
          await assertInViewport(page, '[data-testid="screen-choices"]', `${s.id}/${sc.id} choices`)
          await assertInViewport(page, '[data-testid="primary-cta"]', `${s.id}/${sc.id} CTA`)
        }

        await page.screenshot({
          path: `${OUT_DIR}/design-${s.id}-${sc.id}-390.png`,
          fullPage: false,
        })
      }
    }

    expect(errors).toEqual([])
  })
})
