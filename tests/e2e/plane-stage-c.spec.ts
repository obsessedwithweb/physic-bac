import { expect, test } from "@playwright/test"

const FORBIDDEN_CODE_PATTERN = /\b(F\d+|S\d+|P\d+|J\d+|E\d+)\b/

const PLANE_LESSONS = [
  "inertia",
  "galilean-frame",
  "second-law",
  "action-reaction",
  "pull-force",
  "inclined-plane",
  "chronophotography",
  "energy-conservation",
] as const

const PLANE_EXAMS = [
  "braking-car",
  "pushed-crate",
  "up-the-incline",
  "pulled-box",
  "chronophotography",
  "up-then-down",
  "incline-camera",
] as const

test.describe("Plane Chapter Stage C", () => {
  test("topic switcher & direct lab button work on /mechanics/", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1366, height: 650 })
    await page.goto("/mechanics/")
    await page.evaluate(() => document.fonts.ready)

    // Prominent direct link to Plane Lab
    const labLink = page.getByTestId("open-plane-lab-link")
    await expect(labLink).toBeVisible()
    await expect(labLink).toHaveAttribute("href", "/mechanics/labs/plane/")

    // Switch topic to قوانين نيوتن والمستوي
    await page.getByRole("tab", { name: "قوانين نيوتن والمستوي" }).click()
    await expect(
      page.getByRole("heading", { name: "قوانين نيوتن والمستوي" })
    ).toBeVisible()
    await expect(page.getByTestId("path-progress-badge")).toHaveText("0 من 10")

    // Zero internal codes on the page
    const text = await page.locator("body").innerText()
    expect(text).not.toMatch(FORBIDDEN_CODE_PATTERN)
    expect(text).not.toContain("المرحلة")
  })

  test("all 8 plane lessons, lab, and 7 plane exams load with zero page scroll @ 390x844", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })

    // Lab page with missions 1-6
    await page.goto("/mechanics/labs/plane/")
    await page.evaluate(() => document.fonts.ready)
    await expect(
      page.getByRole("button", { name: "6", exact: true })
    ).toBeVisible()
    const labScroll = await page.evaluate(
      () => document.documentElement.scrollHeight - window.innerHeight
    )
    expect(labScroll).toBeLessThanOrEqual(2)

    for (const slug of PLANE_LESSONS) {
      await page.goto(`/mechanics/lessons/${slug}/`)
      await page.evaluate(() => document.fonts.ready)
      const scroll = await page.evaluate(
        () => document.documentElement.scrollHeight - window.innerHeight
      )
      expect(scroll, `lesson ${slug} no page scroll`).toBeLessThanOrEqual(2)
      const text = await page.locator("body").innerText()
      expect(text, `lesson ${slug} clean text`).not.toMatch(
        FORBIDDEN_CODE_PATTERN
      )
    }

    for (const slug of PLANE_EXAMS) {
      await page.goto(`/mechanics/exams/${slug}/`)
      await page.evaluate(() => document.fonts.ready)
      const scroll = await page.evaluate(
        () => document.documentElement.scrollHeight - window.innerHeight
      )
      expect(scroll, `exam ${slug} no page scroll`).toBeLessThanOrEqual(2)
      await expect(page.getByTestId("keypad-display")).toBeVisible()
      const text = await page.locator("body").innerText()
      expect(text, `exam ${slug} clean text`).not.toMatch(
        FORBIDDEN_CODE_PATTERN
      )
    }
  })
})
