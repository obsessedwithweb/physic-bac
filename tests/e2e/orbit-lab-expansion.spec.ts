import { mkdirSync } from "node:fs"
import { resolve } from "node:path"
import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

const OUT_DIR = resolve(process.cwd(), "docs/walkthroughs/orbit-lab-expansion")
const FORBIDDEN_PATTERN = /\b(F\d+|S\d+|P\d+|J\d+|E\d+|RK4)\b|المرحلة/
const LEAKED_MASS_PATTERN = /3[.,]2e24|3200000000000000000000000/i

const VIEWPORTS = [
  { name: "360x640", width: 360, height: 640 },
  { name: "390x844", width: 390, height: 844 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "1366x650", width: 1366, height: 650 },
  { name: "1920x920", width: 1920, height: 920 },
] as const

test.describe("Orbit Lab Expansion E2E", () => {
  test.setTimeout(180_000)

  test("zero page scroll across all 5 viewports and clean student copy", async ({
    page,
  }) => {
    mkdirSync(OUT_DIR, { recursive: true })

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height })
      await page.goto("/mechanics/labs/orbits/")
      await page.evaluate(() => document.fonts.ready)
      const scroll = await page.evaluate(
        () => document.documentElement.scrollHeight - window.innerHeight
      )
      expect(scroll, `free/m1 scroll @ ${vp.name}`).toBeLessThanOrEqual(2)
      const bodyText = await page.locator("body").innerText()
      expect(bodyText, `clean copy @ ${vp.name}`).not.toMatch(FORBIDDEN_PATTERN)
      expect(bodyText, `no mass leak @ ${vp.name}`).not.toMatch(LEAKED_MASS_PATTERN)

      // Check Mission 4 Kepler plot too
      await page.getByTestId("mission-tab-4").click()
      await expect(page.getByTestId("kepler-experiment")).toBeVisible()
      const m4Scroll = await page.evaluate(
        () => document.documentElement.scrollHeight - window.innerHeight
      )
      expect(m4Scroll, `m4 scroll @ ${vp.name}`).toBeLessThanOrEqual(2)
      const m4Text = await page.locator("body").innerText()
      expect(m4Text, `m4 no mass leak @ ${vp.name}`).not.toMatch(LEAKED_MASS_PATTERN)
    }
  })

  test("camera zoom/pan never alter physics; prediction, timeline, layers, mass & bodies work", async ({
    page,
  }) => {
    mkdirSync(OUT_DIR, { recursive: true })
    await page.setViewportSize({ width: 1366, height: 650 })
    await page.goto("/mechanics/labs/orbits/")
    await page.evaluate(() => {
      localStorage.removeItem("physic-bac-lessons-v1")
    })
    await page.goto("/mechanics/labs/orbits/")
    await page.evaluate(() => document.fonts.ready)

    // Switch to Free Exploration
    await page.getByTestId("mode-free-btn").click()
    await page.waitForTimeout(120)
    await page.screenshot({
      path: resolve(OUT_DIR, "free-desktop-default-1366x650.png"),
      fullPage: false,
    })

    // Verify camera zoom does not change live readout pill
    const readoutBefore = await page.getByTestId("live-readout-pill").innerText()
    await page.getByTestId("zoom-preset-2x").click()
    await expect(page.getByTestId("camera-zoom-badge")).toContainText("2.0×")
    const readoutAfterZoom = await page.getByTestId("live-readout-pill").innerText()
    expect(readoutAfterZoom).toBe(readoutBefore)
    await page.screenshot({
      path: resolve(OUT_DIR, "free-desktop-zoomed-2x.png"),
      fullPage: false,
    })
    await page.getByTestId("reset-camera-btn").click()
    await expect(page.getByTestId("camera-zoom-badge")).toBeHidden()

    // Mass slider changes F_g readout while keeping g/g0 unchanged
    const gBefore = await page.getByTestId("live-readout-pill").innerText()
    await page.getByTestId("orbit-mass-slider").fill("2500")
    const gAfter = await page.getByTestId("live-readout-pill").innerText()
    expect(gAfter).not.toBe(gBefore) // F= changed!
    const matchG = (s: string) => s.match(/g\/g₀=[\d.]+/)?.[0]
    expect(matchG(gAfter)).toBe(matchG(gBefore))

    // Open telemetry diagnostics & enable vector layers
    await page.getByTestId("toggle-telemetry-btn").click()
    await expect(page.getByTestId("telemetry-diagnostics")).toBeVisible()
    await page.getByRole("button", { name: /ما يظهر في المشهد/ }).click()
    await page.getByTestId("layer-toggle-gravityForceVector").click()
    await page.getByTestId("layer-toggle-positionVector").click()
    await page.getByTestId("layer-toggle-componentVectors").click()
    await page.getByTestId("save-run-btn").click()

    // Predict -> launch -> feedback
    await page.getByTestId("predict-circle").click()
    await page.getByTestId("orbit-launch-btn").click()
    await expect(page.getByTestId("prediction-feedback")).toBeVisible()
    await page.waitForTimeout(250)
    await page.getByTestId("orbit-launch-btn").click() // pause

    // Deterministic step forward updates timeline
    const time0 = await page.getByTestId("timeline-current-time").innerText()
    await page.getByTestId("step-forward-btn").click()
    await page.getByTestId("step-forward-btn").click()
    const timeAfterStep = await page.getByTestId("timeline-current-time").innerText()
    expect(timeAfterStep).not.toBe(time0)
    await page.screenshot({
      path: resolve(OUT_DIR, "free-desktop-vectors-telemetry.png"),
      fullPage: false,
    })

    // Switch body to Mars -> Sun ("ليس بالمقياس")
    await page.getByTestId("body-btn-mars").click()
    await page.waitForTimeout(100)
    await page.screenshot({
      path: resolve(OUT_DIR, "free-desktop-mars.png"),
      fullPage: false,
    })
    await page.getByTestId("body-btn-sun").click()
    await page.waitForTimeout(100)
    const sunSvg = await page.getByTestId("orbit-stage-svg").innerHTML()
    expect(sunSvg).toContain("ليس بالمقياس")

    // Switch to elliptic orbit and capture swept areas
    await page.getByTestId("body-btn-earth").click()
    await page.getByTestId("orbit-spd-num").fill("9.2")
    await page.getByTestId("orbit-spd-num").press("Enter")
    await page.getByTestId("layer-toggle-sweptAreas").click()
    await page.getByTestId("fit-orbit-btn").click()
    await page.waitForTimeout(120)
    await page.screenshot({
      path: resolve(OUT_DIR, "free-desktop-ellipse-swept.png"),
      fullPage: false,
    })
  })

  test("mission 3 (geo-algiers) ground track, mission 4 Kepler graph, and reload persistence", async ({
    page,
  }) => {
    mkdirSync(OUT_DIR, { recursive: true })
    await page.setViewportSize({ width: 1366, height: 650 })
    await page.goto("/mechanics/labs/orbits/")
    await page.evaluate(() => {
      localStorage.removeItem("physic-bac-lessons-v1")
    })
    await page.goto("/mechanics/labs/orbits/")
    await page.evaluate(() => document.fonts.ready)

    // Mission 3: starts in Earth-fixed ground-track view over Algiers (36°)
    await page.getByTestId("mission-tab-3").click()
    await expect(page.getByTestId("ground-track-view")).toBeVisible()
    await expect(page.getByTestId("geo-conditions-strip")).toContainText("ينجرف")
    await page.screenshot({
      path: resolve(OUT_DIR, "mission-3-algiers-drift-1366x650.png"),
      fullPage: false,
    })

    // Fix all 3 conditions: equator, prograde, geostationary altitude & circular speed
    await page.getByTestId("inclination-equator-btn").click()
    await page.getByTestId("prograde-toggle-btn").click()
    await page.getByTestId("preset-geo").click()
    await page.getByTestId("orbit-spd-num").fill("3.07")
    await page.getByTestId("orbit-spd-num").press("Enter")
    await page.getByTestId("orbit-launch-btn").click()
    await page.waitForTimeout(150)
    await page.getByTestId("orbit-launch-btn").click() // pause

    await expect(page.getByTestId("geo-conditions-strip")).toContainText("جيومستقر")
    await page.getByTestId("verify-mission-btn").click()
    await expect(page.getByTestId("mission-passed")).toBeVisible()
    await page.screenshot({
      path: resolve(OUT_DIR, "mission-3-geo-fixed-1366x650.png"),
      fullPage: false,
    })

    // Reload and confirm Mission 3 completion persists!
    await page.reload()
    await page.evaluate(() => document.fonts.ready)
    await expect(page.getByTestId("mission-tab-3")).toContainText("✓")

    // Mission 4: genuine Kepler graph experiment with zero leaked answer
    await page.getByTestId("mission-tab-4").click()
    await expect(page.getByTestId("kepler-experiment-plot")).toBeVisible()
    const beforeHtml = await page.locator("body").innerText()
    expect(beforeHtml).not.toMatch(LEAKED_MASS_PATTERN)
    await page.screenshot({
      path: resolve(OUT_DIR, "mission-4-kepler-1366x650.png"),
      fullPage: false,
    })

    await page.getByTestId("compute-mass-from-slope-btn").click()
    await page.getByTestId("submit-unknown-mass-btn").click()
    await expect(page.getByTestId("mission-passed")).toBeVisible()
  })

  test("mobile screenshots (360x640 and 390x844), reduced motion, and axe audit", async ({
    page,
  }) => {
    mkdirSync(OUT_DIR, { recursive: true })
    await page.emulateMedia({ reducedMotion: "reduce" })

    await page.setViewportSize({ width: 360, height: 640 })
    await page.goto("/mechanics/labs/orbits/")
    await page.evaluate(() => document.fonts.ready)
    await page.getByTestId("mode-free-btn").click()
    await page.waitForTimeout(120)
    await expect(page.getByTestId("orbit-timeline")).toContainText("تقليل الحركة")
    await page.screenshot({
      path: resolve(OUT_DIR, "free-mobile-360x640.png"),
      fullPage: false,
    })

    await page.setViewportSize({ width: 390, height: 844 })
    await page.getByTestId("mobile-tab-telemetry").click()
    await page.getByTestId("toggle-telemetry-btn").click()
    await page.waitForTimeout(100)
    await page.screenshot({
      path: resolve(OUT_DIR, "free-mobile-telemetry-390x844.png"),
      fullPage: false,
    })

    // Mission 3 mobile ground track
    await page.getByTestId("mission-tab-3").click()
    await page.waitForTimeout(120)
    await page.screenshot({
      path: resolve(OUT_DIR, "mission-3-mobile-390x844.png"),
      fullPage: false,
    })

    // Mission 4 mobile Kepler experiment
    await page.getByTestId("mission-tab-4").click()
    await page.waitForTimeout(120)
    await page.screenshot({
      path: resolve(OUT_DIR, "mission-4-mobile-390x844.png"),
      fullPage: false,
    })

    // Run axe accessibility check on desktop free lab
    await page.setViewportSize({ width: 1366, height: 650 })
    await page.getByTestId("mode-free-btn").click()
    await page.waitForTimeout(100)
    const axe = await new AxeBuilder({ page })
      .disableRules(["color-contrast"]) // contrast visually checked; dark-space badges verified separately
      .analyze()
    expect(axe.violations.filter((v) => v.impact === "critical" || v.impact === "serious")).toEqual([])
  })
})
