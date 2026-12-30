import { readdirSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { parse } from "yaml"
import { FALL_FIGURES, lessonSchema, PLANE_FIGURES } from "@/lib/lessons"
import { PLANE_MISSIONS, type PlaneLabSnapshot } from "@/engine/missions/plane"

const LESSONS_DIR = resolve(
  process.cwd(),
  "src/content/chapters/mechanics/lessons"
)

describe("plane lesson schema and figure isolation", () => {
  const files = readdirSync(LESSONS_DIR).filter((f) => f.endsWith(".yaml"))

  it("loads all 8 plane lessons with only plane figures and no fall figures", () => {
    const planeLessons = files
      .map((file) => {
        const raw = parse(readFileSync(resolve(LESSONS_DIR, file), "utf8"))
        return { file, data: lessonSchema.parse(raw) }
      })
      .filter((entry) => entry.data.topic === "plane")

    expect(planeLessons).toHaveLength(8)

    for (const { file, data } of planeLessons) {
      for (const screen of data.screens) {
        expect(
          PLANE_FIGURES,
          `${file}:${screen.id} used non-plane figure "${screen.figure}"`
        ).toContain(screen.figure)
        expect(
          FALL_FIGURES,
          `${file}:${screen.id} leaked falling-body figure "${screen.figure}"`
        ).not.toContain(screen.figure)
      }

      const exploreScreens = data.screens.filter((s) => s.type === "explore")
      expect(
        exploreScreens.length,
        `${file} should have an explore screen`
      ).toBeGreaterThan(0)
      for (const s of exploreScreens) {
        expect(
          s.exploreGoal,
          `${file}:${s.id} must have exploreGoal`
        ).toBeDefined()
      }

      const recap = data.screens[data.screens.length - 1]
      expect(recap?.figure, `${file} should end with plane-lab-mission`).toBe(
        "plane-lab-mission"
      )
      expect(recap?.missionId, `${file} recap must set missionId`).toBeDefined()
    }
  })

  it("rejects a plane screen using a falling-body figure", () => {
    const fake = {
      id: "fake-plane",
      slug: "fake-plane",
      order: 1,
      chapterSlug: "mechanics",
      topic: "plane",
      title: "تجربة",
      subtitle: "تجربة",
      nextHref: "/mechanics/",
      nextLabel: "رجوع",
      screens: [
        {
          id: "s1",
          type: "hook",
          title: "عنوان",
          mascotMood: "curious",
          figure: "parachutist",
          ctaLabel: "التالي",
        },
      ],
    }
    expect(() => lessonSchema.parse(fake)).toThrow()
  })

  it("rejects a screen with a missing figure", () => {
    const fake = {
      id: "fake-missing",
      slug: "fake-missing",
      order: 1,
      chapterSlug: "mechanics",
      topic: "plane",
      title: "تجربة",
      subtitle: "تجربة",
      nextHref: "/mechanics/",
      nextLabel: "رجوع",
      screens: [
        {
          id: "s1",
          type: "hook",
          title: "عنوان",
          mascotMood: "curious",
          ctaLabel: "التالي",
        },
      ],
    }
    expect(() => lessonSchema.parse(fake)).toThrow()
  })
})

describe("plane lab mission checks", () => {
  const validStates: Record<string, PlaneLabSnapshot> = {
    "keep-static": {
      angleDeg: 20,
      surfaceId: "rubber",
      splitP: false,
      launched: false,
      massKg: 2,
      g: 10,
      lengthM: 4,
    },
    "wood-incline-slide": {
      angleDeg: 30,
      surfaceId: "wood",
      splitP: false,
      launched: true,
      massKg: 2,
      g: 10,
      lengthM: 4,
    },
    "ice-frictionless": {
      angleDeg: 25,
      surfaceId: "ice",
      splitP: false,
      launched: true,
      massKg: 2,
      g: 10,
      lengthM: 4,
    },
    "split-weight-slide": {
      angleDeg: 35,
      surfaceId: "wood",
      splitP: true,
      launched: true,
      massKg: 2,
      g: 10,
      lengthM: 4,
    },
    "compare-wood-rubber": {
      angleDeg: 30,
      surfaceId: "rubber",
      splitP: false,
      launched: false,
      massKg: 2,
      g: 10,
      lengthM: 4,
    },
    "strobe-acceleration": {
      angleDeg: 30,
      surfaceId: "ice",
      splitP: false,
      launched: true,
      massKg: 2,
      g: 10,
      lengthM: 4,
    },
  }

  for (const mission of PLANE_MISSIONS) {
    it(`${mission.id}: fails from initial state and passes from a valid state`, () => {
      expect(mission.check(mission.initial)).toBe(false)
      const valid = validStates[mission.id]
      expect(
        valid,
        `missing valid state fixture for ${mission.id}`
      ).toBeDefined()
      expect(mission.check(valid)).toBe(true)
    })
  }
})
