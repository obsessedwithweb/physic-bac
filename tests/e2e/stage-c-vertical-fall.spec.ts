import { expect, test, type Page } from "@playwright/test"
import { mkdirSync } from "node:fs"

const OUT_DIR = "docs/walkthroughs/stage-c"
mkdirSync(OUT_DIR, { recursive: true })

const FORBIDDEN_CODE_PATTERN = /\b(F\d+|S\d+|P\d+|J\d+|E\d+)\b/

const VIEWPORTS = [
  { width: 360, height: 640, name: "360x640" },
  { width: 390, height: 844, name: "390x844" },
  { width: 768, height: 1024, name: "768x1024" },
  { width: 1366, height: 650, name: "1366x650" },
  { width: 1920, height: 920, name: "1920x920" },
] as const

const LESSON_SLUGS = [
  "regimes",
  "forces-buoyancy",
  "differential-equation",
  "terminal-velocity",
  "reading-graphs",
  "free-fall",
] as const

const EXAM_ROUTES = [
  { slug: "parachute", url: "/mechanics/exams/E10/" },
  { slug: "falling-body-air", url: "/mechanics/exams/falling-body-air/" },
  { slug: "light-sphere-drag", url: "/mechanics/exams/light-sphere-drag/" },
  { slug: "air-balloon-fall", url: "/mechanics/exams/air-balloon-fall/" },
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

async function assertCleanText(page: Page, label: string) {
  const text = await page.locator("body").innerText()
  expect(text, `${label} must not contain internal codes`).not.toMatch(
    FORBIDDEN_CODE_PATTERN
  )
  expect(text, `${label} must not contain المرحلة`).not.toContain("المرحلة")
}

for (const vp of VIEWPORTS) {
  test.describe(`Stage C layout @ ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } })

    test(`verifies path (10 nodes), skip quiz, all 6 lessons & 4 exams @ ${vp.name}`, async ({
      page,
    }) => {
      // 1. Chapter path
      await page.goto("/mechanics/")
      await page.evaluate(() => document.fonts.ready)
      await assertCleanText(page, `/mechanics/ @ ${vp.name}`)
      await expect(page.getByTestId("path-progress-badge")).toHaveText(
        "0 من 10"
      )

      if (vp.width >= 1024) {
        const snake = page.getByTestId("chapter-path-snake")
        await expect(snake).toBeVisible()
        const box = await snake.boundingBox()
        expect(box).not.toBeNull()
        if (vp.width >= 1366 && vp.height >= 650) {
          expect(
            box!.y + box!.height,
            `all 10 snake nodes visible @ ${vp.name}`
          ).toBeLessThanOrEqual(vp.height + 2)
        }
      }

      if (vp.name === "390x844" || vp.name === "1366x650") {
        await page.screenshot({
          path: `${OUT_DIR}/path-${vp.name}.png`,
          fullPage: false,
        })
      }

      // 2. Skip quiz dialog opens cleanly
      if (vp.name === "390x844") {
        await page.getByTestId("open-skip-quiz").click()
        await expect(page.getByRole("dialog")).toBeVisible()
        await page.screenshot({
          path: `${OUT_DIR}/skip-quiz-390x844.png`,
          fullPage: false,
        })
        await page.getByRole("button", { name: "إغلاق" }).click()
      }

      // 3. All 6 lessons: zero page scroll, clean text, CTA in view
      for (const slug of LESSON_SLUGS) {
        await page.goto(`/mechanics/lessons/${slug}/`)
        await page.evaluate(() => document.fonts.ready)
        await assertCleanText(page, `lesson ${slug} @ ${vp.name}`)

        const pageScroll = await page.evaluate(
          () => document.documentElement.scrollHeight - window.innerHeight
        )
        expect(
          pageScroll,
          `lesson ${slug} no page scroll @ ${vp.name}`
        ).toBeLessThanOrEqual(2)
        await assertInViewport(
          page,
          '[data-testid="primary-cta"]',
          vp.height,
          `lesson ${slug} CTA @ ${vp.name}`
        )

        // Advance to explore screen for new lessons at key viewports to capture screenshots
        if (
          (vp.name === "390x844" || vp.name === "1366x650") &&
          [
            "forces-buoyancy",
            "terminal-velocity",
            "reading-graphs",
            "free-fall",
          ].includes(slug)
        ) {
          // Click through hook -> predict -> explore
          await page.getByTestId("primary-cta").click()
          await page
            .getByRole("radio")
            .nth(slug === "forces-buoyancy" ? 1 : 0)
            .click()
          await page.getByTestId("primary-cta").click()
          // If wrong answer, retry
          if (
            (await page.getByTestId("primary-cta").innerText()).includes("أخرى")
          ) {
            await page.getByTestId("primary-cta").click()
            await page.getByRole("radio").nth(1).click()
            await page.getByTestId("primary-cta").click()
          }
          await page.getByTestId("primary-cta").click()
          await page.screenshot({
            path: `${OUT_DIR}/lesson-${slug}-explore-${vp.name}.png`,
            fullPage: false,
          })
        }
      }

      // 4. All 4 Wave 1 exams: zero page scroll, clean Arabic titles, figure/question/input/CTA in view
      for (const ex of EXAM_ROUTES) {
        await page.goto(ex.url)
        await page.evaluate(() => document.fonts.ready)
        await assertCleanText(page, `exam ${ex.slug} @ ${vp.name}`)

        const pageScroll = await page.evaluate(
          () => document.documentElement.scrollHeight - window.innerHeight
        )
        expect(
          pageScroll,
          `exam ${ex.slug} no page scroll @ ${vp.name}`
        ).toBeLessThanOrEqual(2)
        await assertInViewport(
          page,
          '[data-testid="primary-cta"]',
          vp.height,
          `exam ${ex.slug} CTA @ ${vp.name}`
        )

        if (vp.name !== "360x640") {
          await assertInViewport(
            page,
            '[data-testid="screen-question"]',
            vp.height,
            `exam ${ex.slug} question @ ${vp.name}`
          )
          await assertInViewport(
            page,
            '[data-testid="screen-figure"]',
            vp.height,
            `exam ${ex.slug} figure @ ${vp.name}`
          )
          await assertInViewport(
            page,
            '[data-testid="screen-choices"]',
            vp.height,
            `exam ${ex.slug} input @ ${vp.name}`
          )
        }

        if (vp.name === "390x844" && ex.slug !== "parachute") {
          await page.screenshot({
            path: `${OUT_DIR}/exam-${ex.slug}-390x844.png`,
            fullPage: false,
          })
        }
      }
    })
  })
}

test("Stage C.2/C.3: HintLadder writes progress and RecipeCard has zero internal codes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/mechanics/exams/E10/")
  await page.evaluate(() => document.fonts.ready)

  const hintBtn = page.getByTestId("hint-ladder-btn")
  await expect(hintBtn).toBeVisible()
  for (let i = 0; i < 4; i++) {
    await hintBtn.click()
  }
  await expect(page.getByTestId("hint-ladder-list")).toBeVisible()
  const examScroll = await page.evaluate(
    () => document.documentElement.scrollHeight - window.innerHeight
  )
  expect(examScroll).toBeLessThanOrEqual(2)
  await page.screenshot({
    path: `${OUT_DIR}/exam-hint-ladder-390x844.png`,
    fullPage: false,
  })

  // Submit answer via MathKeypad and confirm pattern attempt is persisted
  await page.getByTestId("keypad-display").click()
  await page.locator('[data-testid="math-keypad"] button[data-key="1"]').click()
  await page.locator('[data-testid="math-keypad"] button[data-key="0"]').click()
  await page.getByTestId("primary-cta").click()
  const stored = await page.evaluate(() =>
    window.localStorage.getItem("physic-bac-progress-v1")
  )
  expect(stored).not.toBeNull()
  expect(stored!).toContain("F4")

  // Desktop screenshot of hint ladder
  await page.setViewportSize({ width: 1366, height: 650 })
  await page.screenshot({
    path: `${OUT_DIR}/exam-hint-ladder-1366x650.png`,
    fullPage: false,
  })

  // Lesson 1 recap shows RecipeCard with zero internal codes (walk real flow)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/mechanics/lessons/regimes/")
  await page.evaluate(() => document.fonts.ready)
  await page.getByTestId("primary-cta").click() // hook -> predict
  await page.getByRole("radio").nth(1).click() // correct curve
  await page.getByTestId("primary-cta").click() // check predict
  await page.getByTestId("primary-cta").click() // -> explore
  await page.getByTestId("primary-cta").click() // -> name
  await page.getByTestId("primary-cta").click() // -> check
  await page.getByRole("radio").nth(0).click() // correct check
  await page.getByTestId("primary-cta").click() // check answer
  await page.getByTestId("primary-cta").click() // -> worked
  await page.getByTestId("primary-cta").click() // -> recap
  await expect(page.getByTestId("recipe-card")).toBeVisible()
  await assertCleanText(page, "lesson 1 recap recipe card")
  await page.screenshot({
    path: `${OUT_DIR}/lesson-recap-recipe-390x844.png`,
    fullPage: false,
  })
})
