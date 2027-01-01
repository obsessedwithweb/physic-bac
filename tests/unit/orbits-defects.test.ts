import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"

import { UNKNOWN_PLANET_MASS_KG } from "@/engine/missions/orbits"

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8")

describe("Phase 0 defect reproduction (confirmed at HEAD)", () => {
  it("geostationary altitude must be reachable via the OrbitLabScene altitude slider", () => {
    const scene = read("src/components/labs/OrbitLabScene.tsx")
    const launchControlsPath = resolve(
      process.cwd(),
      "src/components/labs/orbits/OrbitLaunchControls.tsx"
    )
    let source = scene
    try {
      source += "\n" + readFileSync(launchControlsPath, "utf8")
    } catch {
      // OrbitLaunchControls does not exist yet
    }
    // At HEAD, OrbitLabScene hard-codes max={6000}, making ~35786 km unreachable
    expect(source).not.toMatch(/id="orbit-alt"[\s\S]{0,200}max=\{6000\}/)
  })

  it("unknown-planet mass must never leak in OrbitLabWorkbench or LessonPlayer placeholders", () => {
    const wb = read("src/components/labs/OrbitLabWorkbench.tsx")
    const lp = read("src/components/lesson/LessonPlayer.tsx")
    const leaked = String(UNKNOWN_PLANET_MASS_KG) // "3200000000000000000000000"
    expect(wb).not.toContain("3.2e24")
    expect(wb).not.toContain("3,2e24")
    expect(wb).not.toContain(leaked)
    expect(lp).not.toContain("3.2e24")
    expect(lp).not.toContain("3,2e24")
    expect(lp).not.toContain(leaked)
  })

  it("OrbitLabWorkbench must restore completed missions from persistent lesson progress store", () => {
    const wb = read("src/components/labs/OrbitLabWorkbench.tsx")
    expect(wb).toMatch(/useLessonProgress|lessonProgressStore/)
  })

  it("OrbitLabScene must stop RAF when document is hidden", () => {
    const scene = read("src/components/labs/OrbitLabScene.tsx")
    expect(scene).toContain("visibilityState")
  })

  it("OrbitLabScene must compare student prediction against actual engine outcome", () => {
    const scene = read("src/components/labs/OrbitLabScene.tsx")
    const predPanelPath = resolve(
      process.cwd(),
      "src/components/labs/orbits/OrbitPredictionPanel.tsx"
    )
    let source = scene
    try {
      source += "\n" + readFileSync(predPanelPath, "utf8")
    } catch {
      // panel not yet extracted
    }
    expect(source).toMatch(/prediction-feedback|لم يطابق التوقّع|توقّعك/)
  })
})
