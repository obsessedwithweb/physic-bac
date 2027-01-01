import { describe, expect, it } from "vitest"

import {
  buildViewportTransform,
  clampCamera,
  DEFAULT_CAMERA_STATE,
  fitBounds,
  panBy,
  screenToWorld,
  worldToScreen,
  zoomAtPointer,
} from "@/components/labs/orbits/OrbitCamera"
import {
  buildKeplerExperimentDataset,
  massFromSlopeSI,
  slopeBetweenPoints,
} from "@/engine/measure/orbit-graphs"
import {
  getOrbitMission,
  UNKNOWN_PLANET_DATASET,
  UNKNOWN_PLANET_MASS_KG,
  type OrbitLabSnapshot,
} from "@/engine/missions/orbits"
import {
  evaluateGeostationary,
  sampleGroundTrack,
  subSatellitePoint,
} from "@/engine/physics/ground-track"
import {
  BODIES,
  CircularOrbit,
  computeDiagnostics,
  EllipticOrbit,
  getBodyLaunchBounds,
  getSpeedSliderRange,
  launchStateFromPolar,
  solveOrbitFromState,
} from "@/engine/physics/orbits"

const relErr = (actual: number, expected: number) =>
  Math.abs(actual - expected) / Math.max(1e-30, Math.abs(expected))

describe("Generalized two-body solver (solveOrbitFromState)", () => {
  const earth = BODIES.earth
  const r0 = earth.radiusM + 600e3
  const vCirc = CircularOrbit.orbitalSpeed(earth.massKg, r0)
  const vEsc = CircularOrbit.escapeSpeed(earth.massKg, r0)

  it("matches EllipticOrbit.fromLaunch for tangential prograde launches", () => {
    const legacy = EllipticOrbit.fromLaunch(
      earth.massKg,
      earth.radiusM,
      r0,
      9000
    )
    const sim = solveOrbitFromState(
      launchStateFromPolar({
        centralBodyId: "earth",
        altitudeM: 600e3,
        speedMps: 9000,
        directionDeg: 0,
        prograde: true,
        satelliteMassKg: 500,
      })
    )

    expect(sim.classification).toBe("elliptic")
    expect(sim.outcome).toBe("ellipse")
    expect(relErr(sim.elements.eccentricity, legacy.e)).toBeLessThan(1e-10)
    expect(relErr(sim.elements.periodS ?? 0, legacy.periodS)).toBeLessThan(1e-10)
    expect(relErr(sim.elements.periapsisM ?? 0, legacy.rPeri)).toBeLessThan(1e-10)
    expect(relErr(sim.elements.apoapsisM ?? 0, legacy.rApo)).toBeLessThan(1e-10)

    const t = legacy.periodS * 0.37
    const sOld = EllipticOrbit.stateAt(t, legacy)
    const sNew = sim.stateAt(t)
    expect(relErr(sNew.r, sOld.r)).toBeLessThan(1e-8)
    expect(Math.hypot(sNew.x - sOld.x, sNew.y - sOld.y) / r0).toBeLessThan(1e-8)
  })

  it("gives opposite signed angular momentum & motion direction for retrograde vs prograde", () => {
    const pro = solveOrbitFromState(
      launchStateFromPolar({
        centralBodyId: "earth",
        altitudeM: 800e3,
        speedMps: CircularOrbit.orbitalSpeed(earth.massKg, earth.radiusM + 800e3),
        prograde: true,
      })
    )
    const retro = solveOrbitFromState(
      launchStateFromPolar({
        centralBodyId: "earth",
        altitudeM: 800e3,
        speedMps: CircularOrbit.orbitalSpeed(earth.massKg, earth.radiusM + 800e3),
        prograde: false,
      })
    )
    expect(pro.elements.specificAngularMomentumM2PerS).toBeLessThan(0)
    expect(retro.elements.specificAngularMomentumM2PerS).toBeGreaterThan(0)
    expect(pro.stateAt(100).x).toBeGreaterThan(0)
    expect(retro.stateAt(100).x).toBeLessThan(0)
    expect(relErr(pro.stateAt(100).r, retro.stateAt(100).r)).toBeLessThan(1e-10)
  })

  it("supports non-tangential launch direction with radial velocity component", () => {
    const sim = solveOrbitFromState(
      launchStateFromPolar({
        centralBodyId: "earth",
        altitudeM: 1000e3,
        speedMps: 7600,
        directionDeg: 25,
        prograde: true,
      })
    )
    const s0 = sim.stateAt(0)
    const sNext = sim.stateAt(20)
    expect(s0.vy).toBeGreaterThan(0) // outward radial component
    expect(sNext.r).toBeGreaterThan(s0.r) // initially moving away from Earth
    expect(sim.elements.eccentricity).toBeGreaterThan(0.1)
    expect(sim.classification === "elliptic" || sim.classification === "impact").toBe(
      true
    )
  })

  it("conserves specific energy and angular momentum along elliptic orbit", () => {
    // 500 km at 9.2 km/s with 15° outward tilt dips periapsis into Earth -> real impact!
    const tiltedImpact = solveOrbitFromState(
      launchStateFromPolar({
        centralBodyId: "earth",
        altitudeM: 500e3,
        speedMps: 9200,
        directionDeg: 15,
        prograde: true,
      })
    )
    expect(tiltedImpact.classification).toBe("impact")
    expect(tiltedImpact.elements.periapsisM ?? 0).toBeLessThan(earth.radiusM)

    // Higher altitude with 15° outward tilt stays clear of Earth -> true ellipse
    const sim = solveOrbitFromState(
      launchStateFromPolar({
        centralBodyId: "earth",
        altitudeM: 3500e3,
        speedMps: 7200,
        directionDeg: 15,
        prograde: true,
      })
    )
    expect(sim.classification).toBe("elliptic")
    const e0 = sim.elements.specificEnergyJPerKg
    const h0 = sim.elements.specificAngularMomentumM2PerS
    for (let i = 0; i <= 10; i++) {
      const s = sim.stateAt((sim.durationS * i) / 10)
      const diag = computeDiagnostics(s, earth, 500, sim.elements.eccentricity)
      expect(relErr(diag.specificEnergyJPerKg, e0)).toBeLessThan(1e-8)
      expect(relErr(diag.specificAngularMomentumM2PerS, h0)).toBeLessThan(1e-8)
    }
  })

  it("handles impact, near-circular, parabolic, hyperbolic, radial, and invalid states cleanly", () => {
    const impact = solveOrbitFromState(
      launchStateFromPolar({ centralBodyId: "earth", altitudeM: 500e3, speedMps: 5000 })
    )
    expect(impact.classification).toBe("impact")
    expect(impact.termination).toBe("impact")
    expect(impact.events.some((e) => e.type === "impact")).toBe(true)

    const exactCirc = solveOrbitFromState(
      launchStateFromPolar({ centralBodyId: "earth", altitudeM: 600e3, speedMps: vCirc })
    )
    expect(exactCirc.classification).toBe("circular")
    expect(exactCirc.outcome).toBe("circle")

    const parab = solveOrbitFromState(
      launchStateFromPolar({ centralBodyId: "earth", altitudeM: 600e3, speedMps: vEsc })
    )
    expect(parab.classification).toBe("parabolic")
    expect(parab.outcome).toBe("escape")
    expect(parab.elements.periodS).toBeNull()

    const hyper = solveOrbitFromState(
      launchStateFromPolar({
        centralBodyId: "earth",
        altitudeM: 600e3,
        speedMps: vEsc * 1.15,
      })
    )
    expect(hyper.classification).toBe("hyperbolic")
    expect(hyper.outcome).toBe("escape")
    expect(hyper.meta.maxEnergyRelErr).toBeLessThan(1e-3)

    const radial = solveOrbitFromState(
      launchStateFromPolar({
        centralBodyId: "earth",
        altitudeM: 600e3,
        speedMps: 0,
        directionDeg: 0,
      })
    )
    expect(radial.classification).toBe("radial")
    expect(radial.termination).toBe("impact")
    expect(Number.isFinite(radial.durationS)).toBe(true)

    const invalid = solveOrbitFromState({
      xM: 0,
      yM: earth.radiusM * 0.5,
      vxMps: 7000,
      vyMps: 0,
      centralBodyId: "earth",
      satelliteMassKg: 500,
    })
    expect(invalid.classification).toBe("invalid")
    expect(invalid.termination).toBe("invalid")
  })

  it("changes gravitational force with satellite mass while leaving acceleration & path identical", () => {
    const light = solveOrbitFromState(
      launchStateFromPolar({
        centralBodyId: "earth",
        altitudeM: 800e3,
        speedMps: 8100,
        satelliteMassKg: 500,
      })
    )
    const heavy = solveOrbitFromState(
      launchStateFromPolar({
        centralBodyId: "earth",
        altitudeM: 800e3,
        speedMps: 8100,
        satelliteMassKg: 2000,
      })
    )
    const sLight = light.stateAt(600)
    const sHeavy = heavy.stateAt(600)
    expect(sLight.x).toBeCloseTo(sHeavy.x, 6)
    expect(sLight.y).toBeCloseTo(sHeavy.y, 6)

    const dLight = computeDiagnostics(sLight, earth, 500, light.elements.eccentricity)
    const dHeavy = computeDiagnostics(sHeavy, earth, 2000, heavy.elements.eccentricity)
    expect(relErr(dHeavy.gravitationalForceN, dLight.gravitationalForceN * 4)).toBeLessThan(
      1e-12
    )
    expect(dHeavy.gravitationalAccelerationMps2).toBeCloseTo(
      dLight.gravitationalAccelerationMps2,
      12
    )
  })

  it("provides finite body bounds & speed ranges for all supported bodies", () => {
    for (const bodyId of ["earth", "mars", "jupiter", "saturn", "sun"] as const) {
      const b = getBodyLaunchBounds(bodyId)
      expect(b.altMaxKm).toBeGreaterThan(b.altMinKm)
      const sr = getSpeedSliderRange(bodyId, b.defaultAltKm)
      expect(sr.vEscKms).toBeGreaterThan(sr.vCircKms)
      expect(sr.maxKms).toBeGreaterThan(sr.vEscKms)
    }
    // Earth slider bounds must include geostationary altitude (~35,786 km)
    const earthBounds = getBodyLaunchBounds("earth")
    expect(earthBounds.altMaxKm).toBeGreaterThanOrEqual(36000)
  })
})

describe("Earth rotation, ground track & geostationary criteria", () => {
  const earth = BODIES.earth
  const rGeo = CircularOrbit.radiusFromPeriod(earth.massKg, earth.rotationPeriodS)
  const vGeo = CircularOrbit.orbitalSpeed(earth.massKg, rGeo)

  it("keeps a valid equatorial prograde sidereal circular orbit stationary over one ground point", () => {
    const sim = solveOrbitFromState(
      launchStateFromPolar({
        centralBodyId: "earth",
        altitudeM: rGeo - earth.radiusM,
        speedMps: vGeo,
        prograde: true,
      })
    )
    const track = sampleGroundTrack(
      sim.stateAt,
      0,
      earth.rotationPeriodS,
      25,
      0,
      earth.rotationPeriodS
    )
    for (const pt of track) {
      expect(Math.abs(pt.latDeg)).toBeLessThan(1e-6)
      expect(Math.abs(pt.lonDeg)).toBeLessThan(0.05)
    }
    const geo = evaluateGeostationary({
      body: earth,
      isNearCircular: sim.outcome === "circle",
      periodS: sim.elements.periodS,
      inclinationDeg: 0,
      prograde: true,
    })
    expect(geo.isGeostationary).toBe(true)
  })

  it("shows East/West drift for period mismatch and faster opposite drift for retrograde", () => {
    const lowSim = solveOrbitFromState(
      launchStateFromPolar({
        centralBodyId: "earth",
        altitudeM: 20_000e3,
        speedMps: CircularOrbit.orbitalSpeed(earth.massKg, earth.radiusM + 20_000e3),
        prograde: true,
      })
    )
    const pLow = subSatellitePoint(
      lowSim.stateAt(7200).x,
      lowSim.stateAt(7200).y,
      7200,
      0,
      earth.rotationPeriodS
    )
    expect(pLow.lonDeg).toBeGreaterThan(15) // drifts East

    const retroSim = solveOrbitFromState(
      launchStateFromPolar({
        centralBodyId: "earth",
        altitudeM: rGeo - earth.radiusM,
        speedMps: vGeo,
        prograde: false,
      })
    )
    const pRetro = subSatellitePoint(
      retroSim.stateAt(7200).x,
      retroSim.stateAt(7200).y,
      7200,
      0,
      earth.rotationPeriodS
    )
    expect(pRetro.lonDeg).toBeLessThan(-45) // drifts West rapidly
  })

  it("produces latitude oscillation for inclined orbits and guards Sun rotation", () => {
    const sim = solveOrbitFromState(
      launchStateFromPolar({
        centralBodyId: "earth",
        altitudeM: rGeo - earth.radiusM,
        speedMps: vGeo,
        prograde: true,
      })
    )
    const track = sampleGroundTrack(
      sim.stateAt,
      0,
      earth.rotationPeriodS,
      36,
      36,
      earth.rotationPeriodS
    )
    const maxLat = Math.max(...track.map((p) => p.latDeg))
    const minLat = Math.min(...track.map((p) => p.latDeg))
    expect(maxLat).toBeGreaterThan(34)
    expect(minLat).toBeLessThan(-34)

    const sunGeo = evaluateGeostationary({
      body: BODIES.sun,
      isNearCircular: true,
      periodS: 100000,
      inclinationDeg: 0,
      prograde: true,
    })
    expect(sunGeo.applicable).toBe(false)
    expect(sunGeo.isGeostationary).toBe(false)
  })
})

describe("Kepler unknown-planet experiment helpers", () => {
  it("generates consistent (r³, T²) measurements whose slope recovers UNKNOWN_PLANET_MASS_KG", () => {
    const ds = UNKNOWN_PLANET_DATASET
    expect(ds.moons.length).toBeGreaterThanOrEqual(2)
    const [m1, m2] = ds.moons
    const slope = slopeBetweenPoints(m1.r3M3, m1.t2S2, m2.r3M3, m2.t2S2)
    expect(slope).not.toBeNull()
    const recovered = massFromSlopeSI(slope!)
    expect(recovered).not.toBeNull()
    expect(relErr(recovered!, UNKNOWN_PLANET_MASS_KG)).toBeLessThan(1e-10)
  })

  it("handles arbitrary masses cleanly via buildKeplerExperimentDataset", () => {
    const m = 1.989e30
    const ds = buildKeplerExperimentDataset(m, [1e11, 2e11])
    const slope = slopeBetweenPoints(
      ds.moons[0].r3M3,
      ds.moons[0].t2S2,
      ds.moons[1].r3M3,
      ds.moons[1].t2S2
    )
    expect(relErr(massFromSlopeSI(slope!)!, m)).toBeLessThan(1e-10)
  })
})

describe("OrbitCamera pure math", () => {
  const viewport = { width: 520, height: 340 }
  const basePxPerM = 1e-5

  it("round-trips worldToScreen and screenToWorld", () => {
    const cam = { zoom: 2.3, panX: 42, panY: -28, mode: "manual" as const }
    const t = buildViewportTransform(basePxPerM, cam, viewport, 6)
    const world = { x: 4_500_000, y: -2_200_000 }
    const screen = worldToScreen(world, t)
    const back = screenToWorld(screen, t)
    expect(back.x).toBeCloseTo(world.x, 4)
    expect(back.y).toBeCloseTo(world.y, 4)
  })

  it("keeps the world point fixed under pointer during zoomAtPointer", () => {
    const pointer = { x: 370, y: 120 }
    const cam1 = { ...DEFAULT_CAMERA_STATE, zoom: 1, panX: 15, panY: -10 }
    const t1 = buildViewportTransform(basePxPerM, cam1, viewport, 6)
    const worldBefore = screenToWorld(pointer, t1)

    const cam2 = zoomAtPointer(cam1, pointer, 3.2, basePxPerM, viewport, 6)
    const t2 = buildViewportTransform(basePxPerM, cam2, viewport, 6)
    const worldAfter = screenToWorld(pointer, t2)

    expect(Math.abs(worldAfter.x - worldBefore.x)).toBeLessThan(1)
    expect(Math.abs(worldAfter.y - worldBefore.y)).toBeLessThan(1)
    expect(cam2.mode).toBe("manual")
  })

  it("fits bounds cleanly inside viewport and clamps zoom/pan", () => {
    const bounds = { minX: -1e7, maxX: 1e7, minY: -1.5e7, maxY: 1.5e7 }
    const cam = fitBounds(bounds, basePxPerM, viewport, 24, 6)
    const t = buildViewportTransform(basePxPerM, cam, viewport, 6)
    const sMin = worldToScreen({ x: bounds.minX, y: bounds.maxY }, t)
    const sMax = worldToScreen({ x: bounds.maxX, y: bounds.minY }, t)
    expect(sMin.x).toBeGreaterThanOrEqual(20)
    expect(sMax.x).toBeLessThanOrEqual(viewport.width - 20)
    expect(sMin.y).toBeGreaterThanOrEqual(20)
    expect(sMax.y).toBeLessThanOrEqual(viewport.height - 20)

    const panned = panBy(cam, 99999, -99999)
    const clamped = clampCamera(panned, viewport)
    expect(Math.abs(clamped.panX)).toBeLessThan(99999)
    expect(clamped.zoom).toBeLessThanOrEqual(8)
  })
})

describe("Orbit mission near-miss & physical checks", () => {
  const earth = BODIES.earth

  it("rejects retrograde, inclined, wrong-period, and unlaunched states on geo-algiers", () => {
    const geo = getOrbitMission("geo-algiers")
    const rGeo = CircularOrbit.radiusFromPeriod(earth.massKg, earth.rotationPeriodS)
    const hGeoKm = (rGeo - earth.radiusM) / 1000
    const vGeo = CircularOrbit.orbitalSpeed(earth.massKg, rGeo) / 1000

    const valid: OrbitLabSnapshot = {
      bodyId: "earth",
      altitudeKm: hGeoKm,
      launchSpeedKms: vGeo,
      satMassKg: 1000,
      latitudeDeg: 0,
      inclinationDeg: 0,
      prograde: true,
      launched: true,
    }
    expect(geo.check(valid)).toBe(true)
    expect(geo.check({ ...valid, launched: false })).toBe(false)
    expect(geo.check({ ...valid, prograde: false })).toBe(false)
    expect(geo.check({ ...valid, inclinationDeg: 36, latitudeDeg: 36 })).toBe(false)
    expect(geo.check({ ...valid, altitudeKm: 20000 })).toBe(false)
    expect(geo.diagnose({ ...valid, inclinationDeg: 36 })).toContain("الاستواء")
    expect(geo.diagnose({ ...valid, prograde: false })).toContain("نفس جهة")
  })

  it("rejects wrong altitude and non-launched valid setup on circular-800km", () => {
    const m = getOrbitMission("circular-800km")
    const r800 = earth.radiusM + 800e3
    const v800 = CircularOrbit.orbitalSpeed(earth.massKg, r800) / 1000
    expect(
      m.check({
        ...m.initial,
        altitudeKm: 800,
        launchSpeedKms: v800,
        launched: false,
      })
    ).toBe(false)
    expect(
      m.check({
        ...m.initial,
        altitudeKm: 1200,
        launchSpeedKms: v800,
        launched: true,
      })
    ).toBe(false)
  })

  it("rejects doubling altitude instead of radius on double-period", () => {
    const m = getOrbitMission("double-period")
    const r1200 = earth.radiusM + 1200e3
    const v1200 = CircularOrbit.orbitalSpeed(earth.massKg, r1200) / 1000
    expect(
      m.check({
        ...m.initial,
        altitudeKm: 1200,
        launchSpeedKms: v1200,
        launched: true,
      })
    ).toBe(false)
  })

  it("enforces ±3% mass tolerance on weigh-unknown-planet", () => {
    const m = getOrbitMission("weigh-unknown-planet")
    expect(
      m.check({ ...m.initial, planetMassGuessKg: UNKNOWN_PLANET_MASS_KG * 1.02 })
    ).toBe(true)
    expect(
      m.check({ ...m.initial, planetMassGuessKg: UNKNOWN_PLANET_MASS_KG * 1.05 })
    ).toBe(false)
    expect(
      m.check({ ...m.initial, planetMassGuessKg: UNKNOWN_PLANET_MASS_KG * 0.95 })
    ).toBe(false)
  })
})
