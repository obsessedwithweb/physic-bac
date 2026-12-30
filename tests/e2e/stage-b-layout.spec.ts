import { expect, test, type Page } from "@playwright/test"
import { mkdirSync } from "node:fs"

const OUT_DIR = "docs/walkthroughs/stage-b"
mkdirSync(OUT_DIR, { recursive: true })

const FORBIDDEN_CODE_PATTERN = /\b(F\d+|S\d+|P\d+|J\d+|E\d+)\b/

const VIEWPORTS = [
  { width: 360, height: 640, name: "360x640" },
  { width: 390, height: 844, name: "390x844" },
  { width: 768, height: 1024, name: "768x1024" },
  { width: 1366, height: 650, name: "1366x650" },
  { width: 1920, height: 920, name: "1920x920" },
] as const

async function assertInViewport(
  page: Page,
  selector: string,
  maxH: number,
  label: string
) {
  const box = await page.locator(selector).boundingBox()
  expect(box, `${label} should be visible`).not.toBeNull()
  expect(box!.y, `${label} top >= 0`).toBeGreaterThanOrEqual(-1)
  expect(
    box!.y + box!.height,
    `${label} bottom <= ${maxH}`
  ).toBeLessThanOrEqual(maxH + 2)
}

async function assertNoForbiddenText(page: Page, label: string) {
  const text = await page.locator("body").innerText()
  expect(text, `${label} must not contain internal codes`).not.toMatch(
    FORBIDDEN_CODE_PATTERN
  )
  expect(text, `${label} must not contain المرحلة`).not.toContain("المرحلة")
}

for (const vp of VIEWPORTS) {
  test.describe(`Stage B layout @ ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } })

    test(`chapter path, lesson 1 predict, and E10 exercise @ ${vp.name}`, async ({
      page,
    }) => {
      // 1. Chapter path
      await page.goto("/mechanics/")
      await page.evaluate(() => document.fonts.ready)
      await assertNoForbiddenText(page, `/mechanics/ @ ${vp.name}`)
      await expect(page.getByTestId("path-progress-badge")).toHaveText(
        "0 من 10"
      )

      if (vp.width >= 1024) {
        const snake = page.getByTestId("chapter-path-snake")
        await expect(snake).toBeVisible()
        const box = await snake.boundingBox()
        expect(box, "snake visible").not.toBeNull()
        if (vp.width >= 1366 && vp.height >= 650) {
          expect(
            box!.y + box!.height,
            `all 8 nodes visible at ${vp.name}`
          ).toBeLessThanOrEqual(vp.height + 2)
        }
      } else {
        await expect(page.getByTestId("chapter-path-mobile")).toBeVisible()
      }

      if (vp.name === "390x844" || vp.name === "1366x650") {
        await page.screenshot({
          path: `${OUT_DIR}/path-${vp.name}.png`,
          fullPage: false,
        })
      }

      // 2. Lesson 1: navigate to screen 2 (predict)
      await page.goto("/mechanics/lessons/regimes/")
      await page.evaluate(() => document.fonts.ready)
      await page.getByTestId("primary-cta").click()
      await assertNoForbiddenText(page, `lesson 1 predict @ ${vp.name}`)

      // No page scroll on lesson screens at any viewport
      const lessonPageScroll = await page.evaluate(
        () => document.documentElement.scrollHeight - window.innerHeight
      )
      expect(
        lessonPageScroll,
        `lesson 1 no page scroll @ ${vp.name}`
      ).toBeLessThanOrEqual(2)

      // Primary button always fixed in viewport
      await assertInViewport(
        page,
        '[data-testid="primary-cta"]',
        vp.height,
        `lesson 1 CTA @ ${vp.name}`
      )

      if (vp.name !== "360x640") {
        await assertInViewport(
          page,
          '[data-testid="screen-question"]',
          vp.height,
          `lesson 1 question @ ${vp.name}`
        )
        await assertInViewport(
          page,
          '[data-testid="screen-figure"]',
          vp.height,
          `lesson 1 figure @ ${vp.name}`
        )
        await assertInViewport(
          page,
          '[data-testid="screen-choices"]',
          vp.height,
          `lesson 1 choices @ ${vp.name}`
        )
      }

      if (vp.name === "390x844" || vp.name === "1366x650") {
        await page.screenshot({
          path: `${OUT_DIR}/lesson1-predict-${vp.name}.png`,
          fullPage: false,
        })
      }

      // 3. E10 exercise (calm paper style)
      await page.goto("/mechanics/exams/E10/")
      await page.evaluate(() => document.fonts.ready)
      await assertNoForbiddenText(page, `E10 @ ${vp.name}`)

      const examPageScroll = await page.evaluate(
        () => document.documentElement.scrollHeight - window.innerHeight
      )
      expect(
        examPageScroll,
        `E10 no page scroll @ ${vp.name}`
      ).toBeLessThanOrEqual(2)

      await assertInViewport(
        page,
        '[data-testid="primary-cta"]',
        vp.height,
        `E10 CTA @ ${vp.name}`
      )

      if (vp.name !== "360x640") {
        await assertInViewport(
          page,
          '[data-testid="screen-question"]',
          vp.height,
          `E10 question @ ${vp.name}`
        )
        await assertInViewport(
          page,
          '[data-testid="screen-figure"]',
          vp.height,
          `E10 figure @ ${vp.name}`
        )
        await assertInViewport(
          page,
          '[data-testid="screen-choices"]',
          vp.height,
          `E10 input @ ${vp.name}`
        )
      }

      if (vp.name === "390x844" || vp.name === "1366x650") {
        await page.screenshot({
          path: `${OUT_DIR}/exam-e10-${vp.name}.png`,
          fullPage: false,
        })
      }
    })
  })
}
