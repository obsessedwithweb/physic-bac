import { expect, test } from "@playwright/test"
import { mkdirSync } from "node:fs"

const OUT_DIR = "docs/walkthroughs/plane-stage-a"
mkdirSync(OUT_DIR, { recursive: true })

test.describe("Plane Stage A: Fix 0A (no answer leak)", () => {
  test("same key presses yield identical text across E10 and hailstone-fall", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })

    const runOn = async (url: string, stepToK = false) => {
      await page.goto(url)
      await page.evaluate(() => document.fonts.ready)
      if (stepToK) {
        // Advance hailstone-fall from q1 (v_lim = 25) to q2 (k = 2.04e-4)
        await page.locator("#exam-answer-input").fill("25")
        await page.getByTestId("primary-cta").click()
        await page.getByTestId("primary-cta").click()
      }

      const input = page.locator("#exam-answer-input")
      const placeholder = await input.getAttribute("placeholder")
      const inputMode = await input.getAttribute("inputmode")
      const hasPlusBtn = await page.getByRole("button", { name: "زيادة القيمة" }).count()
      const hasMinusStepper = await page.getByRole("button", { name: "إنقاص القيمة" }).count()
      const hasConstMinus = await page.getByTestId("insert-minus-btn").isVisible()
      const hasConstSci = await page.getByTestId("insert-sci-btn").isVisible()

      await input.fill("")
      await input.type("2,04")
      await page.getByTestId("insert-sci-btn").click()
      await page.getByTestId("insert-minus-btn").click()
      await input.type("4")
      const value = await input.inputValue()

      return { placeholder, inputMode, hasPlusBtn, hasMinusStepper, hasConstMinus, hasConstSci, value }
    }

    const e10 = await runOn("/mechanics/exams/E10/")
    const hail = await runOn("/mechanics/exams/hailstone-fall/", true)

    expect(e10.hasPlusBtn).toBe(0)
    expect(e10.hasMinusStepper).toBe(0)
    expect(hail.hasPlusBtn).toBe(0)
    expect(hail.hasMinusStepper).toBe(0)
    expect(e10.hasConstMinus).toBe(true)
    expect(e10.hasConstSci).toBe(true)
    expect(hail.hasConstMinus).toBe(true)
    expect(hail.hasConstSci).toBe(true)
    expect(e10.placeholder).toBe(hail.placeholder)
    expect(e10.inputMode).toBe(hail.inputMode)
    expect(e10.value).toBe("2,04×10^-4")
    expect(hail.value).toBe(e10.value)
  })
})

for (const vp of [
  { width: 390, height: 844, name: "390x844" },
  { width: 1366, height: 650, name: "1366x650" },
]) {
  test.describe(`Plane Stage A /design/ @ ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } })

    test(`verifies keypad, graph reader, and plane lab with zero page scroll @ ${vp.name}`, async ({
      page,
    }) => {
      await page.goto("/design/")
      await page.evaluate(() => document.fonts.ready)

      const assertNoScroll = async (label: string) => {
        const diff = await page.evaluate(
          () => document.documentElement.scrollHeight - window.innerHeight
        )
        expect(diff, `${label} must have no page scroll @ ${vp.name}`).toBeLessThanOrEqual(2)
      }

      // 1. Keypad tab (inside full exercise screen)
      await assertNoScroll("keypad closed")
      await page.getByTestId("keypad-display").click()
      await expect(page.getByTestId("math-keypad")).toBeVisible()
      await assertNoScroll("keypad open")

      // Tap digits: 2 , 0 4 ×10^ - 4
      for (const k of ["2", ",", "0", "4", "×10^", "-", "4"]) {
        await page.locator(`[data-testid="math-keypad"] button[data-key="${k}"]`).click()
      }
      await page.getByRole("radio", { name: "نيوتن", exact: true }).click()
      await expect(page.getByTestId("keypad-display")).toContainText("2,04")
      await page.screenshot({ path: `${OUT_DIR}/keypad-${vp.name}.png`, fullPage: false })

      // 2. Graph reader tab (coordinates hidden until confirm)
      await page.getByRole("button", { name: "قارئ البيان" }).click()
      await assertNoScroll("graph reader")
      await expect(page.getByTestId("graph-reader-confirmed-coords")).toHaveCount(0)
      await expect(page.getByTestId("reader-result")).toHaveCount(0)

      // Keyboard nudge
      await page.getByTestId("graph-reader-handle").focus()
      await page.keyboard.press("ArrowRight")
      await page.keyboard.press("ArrowUp")
      await expect(page.getByTestId("graph-reader-confirmed-coords")).toHaveCount(0)

      await page.getByTestId("reader-confirm-btn").click()
      await expect(page.getByTestId("graph-reader-confirmed-coords")).toBeVisible()
      await expect(page.getByTestId("reader-result")).toBeVisible()
      await page.screenshot({ path: `${OUT_DIR}/reader-${vp.name}.png`, fullPage: false })

      // 3. Plane lab tab
      await page.getByRole("button", { name: "مختبر المستوي" }).click()
      await assertNoScroll("plane lab")

      // Static friction check (rubber 12 N at α = 15°)
      await page.getByRole("radio", { name: /مطاط/ }).click()
      await page.locator("#plane-angle-slider").fill("15")
      await expect(page.getByTestId("static-status")).toBeVisible()

      // Toggle split P
      await page.getByTestId("split-p-toggle").click()
      await expect(page.getByTestId("p-components")).toBeVisible()

      // Switch to wood at 35° and launch
      await page.getByRole("radio", { name: /خشب/ }).click()
      await page.locator("#plane-angle-slider").fill("35")
      await page.getByTestId("plane-launch-btn").click()
      await page.waitForTimeout(550)
      await page.screenshot({ path: `${OUT_DIR}/lab-${vp.name}.png`, fullPage: false })
    })
  })
}
