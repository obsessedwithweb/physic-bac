/**
 * Pure TypeScript ground-track & Earth-rotation coordinate utilities.
 * No React, no DOM.
 *
 * Sign convention matches OrbitLabScene:
 * - Launch is at (xOrb, yOrb) = (0, r0) above the reference meridian (lon = 0°).
 * - Prograde motion is clockwise (+x at launch): d(phiInertial)/dt > 0.
 * - Planet rotation is in the same clockwise sense: phiEarth(t) = omegaEarth * t.
 * - Inclination rotates the orbital plane about the X axis:
 *     X = xOrb
 *     Y = yOrb * cos(i)
 *     Z = yOrb * sin(i)
 *   So at i = 0°, latitude is 0° everywhere (equatorial).
 *   At i = 36°, the satellite begins at +36° and oscillates between -36° and +36°.
 * - East-positive sub-satellite longitude: lon = wrapPi(atan2(X, Y) - omegaEarth * t).
 */

import type { CelestialBody } from "@/engine/physics/orbits"

export interface SubSatellitePoint {
  tS: number
  latDeg: number
  lonDeg: number
  inertialLonDeg: number
  earthRotationRad: number
  x3M: number
  y3M: number
  z3M: number
}

export function wrapAnglePi(rad: number): number {
  let a = (rad + Math.PI) % (2 * Math.PI)
  if (a < 0) a += 2 * Math.PI
  return a - Math.PI
}

export function earthRotationAngleRad(
  tS: number,
  rotationPeriodS: number,
  theta0Rad = 0
): number {
  if (!Number.isFinite(rotationPeriodS) || rotationPeriodS <= 0) {
    return theta0Rad
  }
  const omega = (2 * Math.PI) / rotationPeriodS
  return theta0Rad + omega * tS
}

export function subSatellitePoint(
  xOrbM: number,
  yOrbM: number,
  tS: number,
  inclinationDeg: number,
  rotationPeriodS: number,
  theta0Rad = 0
): SubSatellitePoint {
  const incRad = (inclinationDeg * Math.PI) / 180
  const x3M = xOrbM
  const y3M = yOrbM * Math.cos(incRad)
  const z3M = yOrbM * Math.sin(incRad)
  const r = Math.hypot(x3M, y3M, z3M)

  const sinLat = r > 0 ? Math.max(-1, Math.min(1, z3M / r)) : 0
  const latRad = Math.asin(sinLat)
  const inertialLonRad = Math.atan2(x3M, y3M)
  const rotRad = earthRotationAngleRad(tS, rotationPeriodS, theta0Rad)
  const lonRad = wrapAnglePi(inertialLonRad - rotRad)

  return {
    tS,
    latDeg: (latRad * 180) / Math.PI,
    lonDeg: (lonRad * 180) / Math.PI,
    inertialLonDeg: (wrapAnglePi(inertialLonRad) * 180) / Math.PI,
    earthRotationRad: rotRad,
    x3M,
    y3M,
    z3M,
  }
}

export function sampleGroundTrack(
  stateAt: (tS: number) => { x: number; y: number },
  startS: number,
  endS: number,
  count: number,
  inclinationDeg: number,
  rotationPeriodS: number,
  theta0Rad = 0
): SubSatellitePoint[] {
  const n = Math.max(2, count)
  const pts: SubSatellitePoint[] = []
  for (let i = 0; i < n; i++) {
    const tS = startS + ((endS - startS) * i) / (n - 1)
    const s = stateAt(tS)
    pts.push(
      subSatellitePoint(s.x, s.y, tS, inclinationDeg, rotationPeriodS, theta0Rad)
    )
  }
  return pts
}

export interface GeostationaryCheck {
  applicable: boolean
  isGeostationary: boolean
  circularOk: boolean
  periodOk: boolean
  equatorialOk: boolean
  progradeOk: boolean
  periodDiffS: number | null
  maxLatDeg: number
}

export function evaluateGeostationary(params: {
  body: CelestialBody
  isNearCircular: boolean
  periodS: number | null
  inclinationDeg: number
  prograde: boolean
  periodToleranceS?: number
  inclinationToleranceDeg?: number
}): GeostationaryCheck {
  const {
    body,
    isNearCircular,
    periodS,
    inclinationDeg,
    prograde,
    periodToleranceS = 900,
    inclinationToleranceDeg = 1,
  } = params

  if (!Number.isFinite(body.rotationPeriodS) || body.rotationPeriodS <= 0) {
    return {
      applicable: false,
      isGeostationary: false,
      circularOk: isNearCircular,
      periodOk: false,
      equatorialOk: false,
      progradeOk: false,
      periodDiffS: null,
      maxLatDeg: Math.abs(inclinationDeg),
    }
  }

  const periodDiffS =
    periodS !== null && Number.isFinite(periodS)
      ? periodS - body.rotationPeriodS
      : null
  const periodOk =
    periodDiffS !== null && Math.abs(periodDiffS) <= periodToleranceS
  const equatorialOk = Math.abs(inclinationDeg) <= inclinationToleranceDeg
  const progradeOk = prograde
  const circularOk = isNearCircular

  return {
    applicable: true,
    isGeostationary: circularOk && periodOk && equatorialOk && progradeOk,
    circularOk,
    periodOk,
    equatorialOk,
    progradeOk,
    periodDiffS,
    maxLatDeg: Math.min(90, Math.abs(inclinationDeg)),
  }
}
