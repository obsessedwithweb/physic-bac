import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"
import { mkdirSync } from "node:fs"

const SCREENSHOT_DIR = "test-results/phase1-screenshots"
mkdirSync(SCREENSHOT_DIR, { recursive: true })

async function assertNoOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth
  )
  expect(overflow).toBeLessThanOrEqual(1)
}

test.describe("Phase 1 E10 tracer bullet", () => {
  test("student navigates / -> /mechanics/ -> E10, watches F2, triggers diagnosis, generates seed, solves F9, and persists mastery", async ({
    page,
  }, testInfo) => {
    const errors: string[] = []
    page.on("pageerror", (e) => errors.push(e.message))
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text())
    })

    // 1. Navigate from landing page to mechanics map to E10
    await page.goto("/")
    await page.getByRole("link", { name: "ابدأ الوحدة" }).click()
    await expect(page).toHaveURL(/\/mechanics\/$/)
    await assertNoOverflow(page)

    await page.getByRole("link", { name: "ابدأ تمرين E10" }).first().click()
    await expect(page).toHaveURL(/\/mechanics\/exams\/E10\/$/)

    // Wait for E10Workbench hydration (client:visible)
    const island = page.locator('astro-island[component-export="E10Workbench"]')
    await island.scrollIntoViewIfNeeded()
    await expect(island).not.toHaveAttribute("ssr", "")
    await page.evaluate(() => document.fonts.ready)
    await assertNoOverflow(page)

    // Screenshot initial state
    await page.screenshot({
      path: `${SCREENSHOT_DIR}/e10-watch-${testInfo.project.name}.png`,
      fullPage: true,
    })

    // Verify visual column is sticky on desktop
    if (testInfo.project.name === "desktop-1280") {
      const position = await page
        .getByTestId("sticky-visual-column")
        .evaluate((el) => getComputedStyle(el).position)
      expect(position).toBe("sticky")
    }

    // 2. Verify Previous/Next in watch mode and complete F2 (7 steps)
    await expect(
      page.getByRole("button", { name: "الخطوة السابقة" })
    ).toBeDisabled()
    await page.getByRole("button", { name: "الخطوة التالية" }).click()
    await expect(page.getByText("خطوة 2 من 7")).toBeVisible()
    await page.getByRole("button", { name: "الخطوة السابقة" }).click()
    await expect(page.getByText("خطوة 1 من 7")).toBeVisible()
    for (let i = 0; i < 6; i++) {
      await page.getByRole("button", { name: "الخطوة التالية" }).click()
    }
    await page.getByRole("button", { name: "إنهاء العرض" }).click()
    await expect(page.getByText(/بطاقة الخطوات \(F2\)/)).toBeVisible()
    await expect(page.getByTestId("mastery-badge")).toContainText("شوهد")

    // 3. Switch to faded mode on F2 and trigger a known mistake (lost-sign-of-a)
    await page.getByRole("tab", { name: "موجّه" }).click()
    // Advance through the 4 shown steps (fadedCount = 3 -> steps 0..3 shown)
    for (let i = 0; i < 4; i++) {
      await page.getByRole("button", { name: "الخطوة التالية" }).click()
    }
    // Step 5: project signs (+ for P, - for f)
    await page.getByRole("button", { name: "مسقط الثقل +" }).click()
    await page.getByRole("button", { name: "مسقط الاحتكاك -" }).click()
    await page.getByRole("button", { name: "تحقّق" }).click()
    await page.getByRole("button", { name: "الخطوة التالية" }).click()

    // Step 6: build equation
    await page.getByRole("radio", { name: /قسمة صحيحة على m/ }).click()
    await page.getByRole("button", { name: "تحقّق" }).click()
    await page.getByRole("button", { name: "الخطوة التالية" }).click()

    // Step 7: enter wrong positive A = 0,8 -> triggers lost-sign-of-a diagnosis
    await page.getByLabel(/المعامل A/).fill("0,8")
    await page.getByLabel(/الحد الثابت B/).fill("10")
    await page.getByRole("button", { name: "تحقّق" }).click()
    await expect(
      page.locator('[data-diagnosis="lost-sign-of-a"]')
    ).toBeVisible()

    // Test ghost line appears when scrubbing k
    const kSlider = page.locator("#k-scrubber")
    await kSlider.fill("100")
    await expect(page.getByTestId("ghost-line")).toBeVisible()

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/e10-diagnosis-${testInfo.project.name}.png`,
      fullPage: true,
    })

    // Fix A -> -0,8 and complete F2 faded
    await page.getByLabel(/المعامل A/).fill("-0,8")
    await page.getByRole("button", { name: "تحقّق" }).click()
    await page.getByRole("button", { name: "إنهاء النمط" }).click()
    await expect(page.getByTestId("mastery-badge")).toContainText("موجّه")

    // 4. Generate a new variant seed and verify URL hash updates
    await page.getByRole("button", { name: "أعطني أرقاماً جديدة" }).click()
    await expect(page).toHaveURL(/#seed=\d+/)

    // 5. Switch to F9 solve mode and run axe accessibility check
    await page.getByRole("button", { name: /F9:/ }).click()
    await page.getByRole("tab", { name: "حلّ بنفسك" }).click()

    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze()
    const blocking = axe.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical"
    )
    expect(
      blocking,
      `Axe violations on E10: ${JSON.stringify(blocking.map((v) => v.id))}`
    ).toEqual([])

    // Reload preserves F2 mastery
    await page.reload()
    const islandAfter = page.locator(
      'astro-island[component-export="E10Workbench"]'
    )
    await islandAfter.scrollIntoViewIfNeeded()
    await expect(islandAfter).not.toHaveAttribute("ssr", "")
    await expect(page.getByTestId("mastery-badge")).toContainText("موجّه")

    expect(errors).toEqual([])
  })
})
