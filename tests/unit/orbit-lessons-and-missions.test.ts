import { readdirSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { parse } from "yaml"

import {
  ORBIT_MISSIONS,
  UNKNOWN_PLANET_MASS_KG,
  type OrbitLabSnapshot,
} from "@/engine/missions/orbits"
import { BODIES, CircularOrbit } from "@/engine/physics/orbits"
import { ORBIT_TEACH_ITEMS } from "@/engine/teach/orbits"
import {
  FALL_FIGURES,
  lessonSchema,
  ORBIT_FIGURES,
  PLANE_FIGURES,
} from "@/lib/lessons"

const LESSONS_DIR = resolve(
  process.cwd(),
  "src/content/chapters/mechanics/lessons"
)

describe("orbit lesson schema and figure isolation", () => {
  const files = readdirSync(LESSONS_DIR).filter((f) => f.endsWith(".yaml"))

  it("loads all orbit lessons with only orbit figures", () => {
    const orbitLessons = files
      .map((file) => ({
        file,
        data: lessonSchema.parse(
          parse(readFileSync(resolve(LESSONS_DIR, file), "utf8"))
        ),
      }))
      .filter((entry) => entry.data.topic === "orbits")

    expect(orbitLessons).toHaveLength(8)

    const usedMissions = new Set<string>()
    const usedTeach = new Set<string>()

    for (const { file, data } of orbitLessons) {
      for (const screen of data.screens) {
        expect(ORBIT_FIGURES, `${file}:${screen.id}`).toContain(screen.figure)
        expect(FALL_FIGURES, `${file}:${screen.id}`).not.toContain(
          screen.figure
        )
        expect(PLANE_FIGURES, `${file}:${screen.id}`).not.toContain(
          screen.figure
        )
        if (screen.orbitMissionId) usedMissions.add(screen.orbitMissionId)
        if (screen.teachId) usedTeach.add(screen.teachId)
      }
      expect(
        data.screens.some((s) => s.type === "mission"),
        `${file} needs mission`
      ).toBe(true)
      expect(
        data.screens.some((s) => s.type === "teach"),
        `${file} needs teach`
      ).toBe(true)
    }

    // All 5 missions and all 5 «علّمه» items must be wired into Lessons 1-8
    for (const m of ORBIT_MISSIONS) {
      expect(usedMissions.has(m.id), `mission ${m.id} unused`).toBe(true)
    }
    for (const t of ORBIT_TEACH_ITEMS) {
      expect(usedTeach.has(t.id), `teach item ${t.id} unused`).toBe(true)
    }
  })

  it("rejects an orbit lesson screen using a falling-body or plane figure", () => {
    const base = {
      id: "fake-orbit",
      slug: "fake-orbit",
      order: 1,
      chapterSlug: "mechanics",
      topic: "orbits",
      title: "عنوان",
      subtitle: "فرعي",
      nextHref: "/mechanics/",
      nextLabel: "رجوع",
    }

    expect(() =>
      lessonSchema.parse({
        ...base,
        screens: [
          {
            id: "s1",
            type: "hook",
            eyebrow: "أ",
            title: "ب",
            figure: "parachutist",
          },
        ],
      })
    ).toThrow()

    expect(() =>
      lessonSchema.parse({
        ...base,
        screens: [
          {
            id: "s1",
            type: "hook",
            eyebrow: "أ",
            title: "ب",
            figure: "incline-scene",
          },
        ],
      })
    ).toThrow()

    expect(() =>
      lessonSchema.parse({
        ...base,
        screens: [{ id: "s1", type: "hook", eyebrow: "أ", title: "ب" }],
      })
    ).toThrow()
  })
})

describe("orbit lab missions", () => {
  const r800 = BODIES.earth.radiusM + 800e3
  const v800 = CircularOrbit.orbitalSpeed(BODIES.earth.massKg, r800) / 1000

  const rDouble = (BODIES.earth.radiusM + 600e3) * Math.cbrt(4)
  const hDoubleKm = (rDouble - BODIES.earth.radiusM) / 1000
  const vDouble =
    CircularOrbit.orbitalSpeed(BODIES.earth.massKg, rDouble) / 1000

  const rGeo = CircularOrbit.radiusFromPeriod(
    BODIES.earth.massKg,
    BODIES.earth.rotationPeriodS
  )
  const hGeoKm = (rGeo - BODIES.earth.radiusM) / 1000
  const vGeo = CircularOrbit.orbitalSpeed(BODIES.earth.massKg, rGeo) / 1000

  const validStates: Record<string, OrbitLabSnapshot> = {
    "circular-800km": {
      bodyId: "earth",
      altitudeKm: 800,
      launchSpeedKms: v800,
      satMassKg: 500,
      latitudeDeg: 0,
      prograde: true,
      launched: true,
    },
    "double-period": {
      bodyId: "earth",
      altitudeKm: hDoubleKm,
      launchSpeedKms: vDouble,
      satMassKg: 500,
      latitudeDeg: 0,
      prograde: true,
      launched: true,
    },
    "geo-algiers": {
      bodyId: "earth",
      altitudeKm: hGeoKm,
      launchSpeedKms: vGeo,
      satMassKg: 1000,
      latitudeDeg: 0,
      prograde: true,
      launched: true,
    },
    "weigh-unknown-planet": {
      bodyId: "earth",
      altitudeKm: 1000,
      launchSpeedKms: 7.35,
      satMassKg: 500,
      latitudeDeg: 0,
      prograde: true,
      launched: false,
      planetMassGuessKg: UNKNOWN_PLANET_MASS_KG,
    },
    "periapsis-double-apoapsis": {
      bodyId: "earth",
      altitudeKm: 500,
      launchSpeedKms:
        Math.sqrt(
          ((4 / 3) * (6.67e-11 * BODIES.earth.massKg)) /
            (BODIES.earth.radiusM + 500e3)
        ) / 1000,
      satMassKg: 500,
      latitudeDeg: 0,
      prograde: true,
      launched: true,
    },
  }

  for (const mission of ORBIT_MISSIONS) {
    it(`${mission.id}: fails on initial state and passes on valid state`, () => {
      expect(mission.check(mission.initial)).toBe(false)
      const valid = validStates[mission.id]
      expect(valid).toBeDefined()
      expect(mission.check(valid)).toBe(true)
    })
  }
})

describe("«علّمه» teach-back checks", () => {
  const validProofs: Record<string, OrbitLabSnapshot> = {
    "no-gravity-in-orbit": {
      bodyId: "earth",
      altitudeKm: 400,
      launchSpeedKms: 7.67,
      satMassKg: 500,
      latitudeDeg: 0,
      prograde: true,
      launched: true,
    },
    "centrifugal-force": {
      bodyId: "earth",
      altitudeKm: 800,
      launchSpeedKms:
        CircularOrbit.orbitalSpeed(
          BODIES.earth.massKg,
          BODIES.earth.radiusM + 800e3
        ) / 1000,
      satMassKg: 500,
      latitudeDeg: 0,
      prograde: true,
      launched: true,
    },
    "heavier-faster": {
      bodyId: "earth",
      altitudeKm: 800,
      launchSpeedKms:
        CircularOrbit.orbitalSpeed(
          BODIES.earth.massKg,
          BODIES.earth.radiusM + 800e3
        ) / 1000,
      satMassKg: 1800,
      latitudeDeg: 0,
      prograde: true,
      launched: true,
    },
    "any-24h-geo": {
      bodyId: "earth",
      altitudeKm:
        (CircularOrbit.radiusFromPeriod(
          BODIES.earth.massKg,
          BODIES.earth.rotationPeriodS
        ) -
          BODIES.earth.radiusM) /
        1000,
      launchSpeedKms:
        CircularOrbit.orbitalSpeed(
          BODIES.earth.massKg,
          CircularOrbit.radiusFromPeriod(
            BODIES.earth.massKg,
            BODIES.earth.rotationPeriodS
          )
        ) / 1000,
      satMassKg: 1000,
      latitudeDeg: 0,
      prograde: true,
      launched: true,
    },
    "ellipse-const-speed": {
      bodyId: "earth",
      altitudeKm: 500,
      launchSpeedKms: 8.8,
      satMassKg: 500,
      latitudeDeg: 0,
      prograde: true,
      launched: true,
    },
  }

  for (const item of ORBIT_TEACH_ITEMS) {
    it(`${item.id}: fails initial proof, passes valid proof, has one correct spot choice`, () => {
      expect(item.checkProof(item.proofInitial)).toBe(false)
      expect(item.checkProof(validProofs[item.id])).toBe(true)
      expect(item.spotChoices.filter((c) => c.correct)).toHaveLength(1)
      expect(item.correctOrder.length).toBe(item.sentenceTiles.length)
    })
  }
})
