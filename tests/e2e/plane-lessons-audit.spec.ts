import { mkdirSync } from "node:fs"
import { resolve } from "node:path"
import { expect, test } from "@playwright/test"

const OUT_DIR = resolve(process.cwd(), "docs/walkthroughs/plane-fix-audit")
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

test.describe("Plane Lessons Screenshot Audit (360×800)", () => {
  test.setTimeout(180_000)

  test("screenshots every screen of all 8 plane lessons and the plane lab", async ({
    page,
  }) => {
    mkdirSync(OUT_DIR, { recursive: true })
    await page.setViewportSize({ width: 360, height: 800 })

    // Plane lab screenshot at 360×800
    await page.goto("/mechanics/labs/plane/")
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(200)
    await page.screenshot({
      path: resolve(OUT_DIR, "plane-lab-360.png"),
      fullPage: false,
    })

    for (const slug of PLANE_LESSONS) {
      await page.goto(`/mechanics/lessons/${slug}/`)
      await page.evaluate(() => document.fonts.ready)

      // Always reset saved screen to 0 so we capture screens 1..7 deterministically
      await page.evaluate((s) => {
        try {
          const raw = localStorage.getItem("physic-bac:progress:v1")
          if (raw) {
            const parsed = JSON.parse(raw)
            if (parsed?.lessons?.screenBySlug) {
              delete parsed.lessons.screenBySlug[s]
            }
            localStorage.setItem(
              "physic-bac:progress:v1",
              JSON.stringify(parsed)
            )
          }
        } catch {
          // ignore
        }
      }, slug)
      await page.goto(`/mechanics/lessons/${slug}/`)
      await page.evaluate(() => document.fonts.ready)

      for (let s = 1; s <= 7; s++) {
        await page.waitForTimeout(150)
        const text = await page.locator("body").innerText()
        expect(text, `${slug} screen ${s} forbidden code`).not.toMatch(
          FORBIDDEN_CODE_PATTERN
        )
        expect(text, `${slug} screen ${s} forbidden word`).not.toContain(
          "المرحلة"
        )

        await page.screenshot({
          path: resolve(OUT_DIR, `${slug}-s${s}.png`),
          fullPage: false,
        })

        if (s === 7) break

        // Advance deterministically until progress badge reflects step s + 1
        const targetBadge = `${s + 1} من 7`
        const cta = page.getByTestId("primary-cta")
        for (let guard = 0; guard < 10; guard++) {
          const badge = await page.locator("header").innerText()
          if (badge.includes(targetBadge)) break

          const radios = page.locator(
            '[data-testid="screen-choices"] button[role="radio"]'
          )
          const radioCount = await radios.count()
          if (radioCount > 0 && (await cta.isDisabled())) {
            await radios.nth(guard % radioCount).click()
            await page.waitForTimeout(60)
          }
          await cta.click()
          await page.waitForTimeout(100)
          if ((await cta.innerText()).includes("جرّب مرة أخرى")) {
            await cta.click()
            await page.waitForTimeout(60)
            const nextIdx = (guard + 1) % radioCount
            await radios.nth(nextIdx).click()
            await page.waitForTimeout(60)
          }
        }
      }
    }
  })
})
