import { BODIES, CircularOrbit, EllipticOrbit } from "@/engine/physics/orbits"

export interface OrbitLabSnapshot {
  bodyId: "earth" | "mars" | "jupiter" | "saturn" | "sun"
  altitudeKm: number
  launchSpeedKms: number
  satMassKg: number
  latitudeDeg: number
  prograde: boolean
  launched: boolean
  /** Optional guess submitted by student for mission 4 (weigh unknown planet) */
  planetMassGuessKg?: number
}

export type OrbitMissionId =
  | "circular-800km"
  | "double-period"
  | "geo-algiers"
  | "weigh-unknown-planet"
  | "periapsis-double-apoapsis"

export interface OrbitMissionSpec {
  id: OrbitMissionId
  title: string
  goal: string
  whyQuestion: string
  /** Guaranteed starting state that does NOT pass check() */
  initial: OrbitLabSnapshot
  check: (snap: OrbitLabSnapshot) => boolean
}

const EARTH = BODIES.earth

/** Reference orbit used in mission 2 ("double-period") */
export const REF_ALTITUDE_KM = 600
export const REF_RADIUS_M = EARTH.radiusM + REF_ALTITUDE_KM * 1000
export const REF_PERIOD_S = CircularOrbit.period(EARTH.massKg, REF_RADIUS_M)

/** Unknown planet true mass used in mission 4 */
export const UNKNOWN_PLANET_MASS_KG = 3.2e24

export const ORBIT_MISSIONS: OrbitMissionSpec[] = [
  {
    id: "circular-800km",
    title: "ضع القمر في مدار دائري على ارتفاع 800 km",
    goal: "اضبط الارتفاع قريباً من 800 km والسرعة المماسية حتى يصبح المدار دائرياً، ثم أطلق.",
    whyQuestion:
      "لماذا بقي دائرياً؟ لأن السرعة المماسية تساوي تماماً √(GM/r) عند ذلك الارتفاع.",
    initial: {
      bodyId: "earth",
      altitudeKm: 400,
      launchSpeedKms: 5.5,
      satMassKg: 500,
      latitudeDeg: 0,
      prograde: true,
      launched: false,
    },
    check: (snap) => {
      if (!snap.launched) return false
      const r = EARTH.radiusM + snap.altitudeKm * 1000
      const orbit = EllipticOrbit.fromLaunch(
        EARTH.massKg,
        EARTH.radiusM,
        r,
        snap.launchSpeedKms * 1000
      )
      return orbit.outcome === "circle" && Math.abs(snap.altitudeKm - 800) <= 40
    },
  },
  {
    id: "double-period",
    title: "ضاعف الدور: أين يجب أن يكون؟",
    goal: "ارفع الارتفاع واضبط السرعة الدائرية ليصبح الدور ضعف دور مدار 600 km.",
    whyQuestion:
      "وفق قانون كبلر الثالث T² ∝ r³، لمضاعفة الدور يجب ضرب نصف القطر في ∛4 ≈ 1,59.",
    initial: {
      bodyId: "earth",
      altitudeKm: 600,
      launchSpeedKms: 7.56,
      satMassKg: 500,
      latitudeDeg: 0,
      prograde: true,
      launched: false,
    },
    check: (snap) => {
      if (!snap.launched) return false
      const r = EARTH.radiusM + snap.altitudeKm * 1000
      const orbit = EllipticOrbit.fromLaunch(
        EARTH.massKg,
        EARTH.radiusM,
        r,
        snap.launchSpeedKms * 1000
      )
      if (orbit.outcome !== "circle") return false
      const ratio = orbit.periodS / REF_PERIOD_S
      return Math.abs(ratio - 2) <= 0.08
    },
  },
  {
    id: "geo-algiers",
    title: "ثبّت قمراً فوق الجزائر العاصمة",
    goal: "حاول تثبيت القمر فوق الجزائر (36° شمالاً). ستكتشف الشرط الذي لا يمكن كسره!",
    whyQuestion:
      "لا يبقى القمر ثابتاً فوق الجزائر لأن مداره يجب أن يكون في مستوى خط الاستواء (0°).",
    initial: {
      bodyId: "earth",
      altitudeKm: 12000,
      launchSpeedKms: 4.5,
      satMassKg: 1000,
      latitudeDeg: 36,
      prograde: false,
      launched: false,
    },
    check: (snap) => {
      if (!snap.launched) return false
      const r = EARTH.radiusM + snap.altitudeKm * 1000
      const orbit = EllipticOrbit.fromLaunch(
        EARTH.massKg,
        EARTH.radiusM,
        r,
        snap.launchSpeedKms * 1000
      )
      const periodOk = Math.abs(orbit.periodS - EARTH.rotationPeriodS) <= 900
      return (
        orbit.outcome === "circle" &&
        periodOk &&
        snap.prograde &&
        Math.abs(snap.latitudeDeg) <= 1
      )
    },
  },
  {
    id: "weigh-unknown-planet",
    title: "احسب كتلة كوكب مجهول من قمرين",
    goal: "استعمل ميل بيان T² بدلالة r³ لإيجاد كتلة الكوكب المجهول بدقة ±3%.",
    whyQuestion:
      "لأن ميل المستقيم يساوي 4π²/(GM)، نستنتج كتلة الكوكب مباشرة دون لمسه.",
    initial: {
      bodyId: "earth",
      altitudeKm: 1000,
      launchSpeedKms: 7.35,
      satMassKg: 500,
      latitudeDeg: 0,
      prograde: true,
      launched: false,
      planetMassGuessKg: undefined,
    },
    check: (snap) => {
      if (
        snap.planetMassGuessKg === undefined ||
        !Number.isFinite(snap.planetMassGuessKg)
      ) {
        return false
      }
      const relErr =
        Math.abs(snap.planetMassGuessKg - UNKNOWN_PLANET_MASS_KG) /
        UNKNOWN_PLANET_MASS_KG
      return relErr <= 0.03
    },
  },
  {
    id: "periapsis-double-apoapsis",
    title: "اجعل سرعته عند الحضيض ضعف سرعته عند الأوج",
    goal: "اختر سرعة مماسية أكبر من السرعة الدائرية ليتشكل مدار إهليلجي يحقق v_p / v_a ≈ 2، ثم أطلق.",
    whyQuestion:
      "من قانون كبلر الثاني r_p·v_p = r_a·v_a، إذن v_p = 2 v_a تعني أن الأوج يبعد ضعف بعد الحضيض.",
    initial: {
      bodyId: "earth",
      altitudeKm: 500,
      launchSpeedKms: 7.6,
      satMassKg: 500,
      latitudeDeg: 0,
      prograde: true,
      launched: false,
    },
    check: (snap) => {
      if (!snap.launched) return false
      const r = EARTH.radiusM + snap.altitudeKm * 1000
      const orbit = EllipticOrbit.fromLaunch(
        EARTH.massKg,
        EARTH.radiusM,
        r,
        snap.launchSpeedKms * 1000
      )
      if (orbit.outcome !== "ellipse" || orbit.vApo <= 0) return false
      const ratio = orbit.vPeri / orbit.vApo
      return Math.abs(ratio - 2) <= 0.12
    },
  },
]

export function getOrbitMission(id: OrbitMissionId): OrbitMissionSpec {
  return ORBIT_MISSIONS.find((m) => m.id === id) ?? ORBIT_MISSIONS[0]
}
