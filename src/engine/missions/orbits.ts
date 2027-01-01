import { buildKeplerExperimentDataset } from "@/engine/measure/orbit-graphs"
import { evaluateGeostationary } from "@/engine/physics/ground-track"
import {
  BODIES,
  CircularOrbit,
  launchStateFromPolar,
  solveOrbitFromState,
  type BodyId,
} from "@/engine/physics/orbits"

export interface OrbitLabSnapshot {
  bodyId: BodyId
  altitudeKm: number
  launchSpeedKms: number
  satMassKg: number
  /** Legacy field kept for compatibility with existing lesson/teach code */
  latitudeDeg: number
  /** Explicit orbital plane inclination relative to equator (deg, 0 = equatorial) */
  inclinationDeg?: number
  /** Launch angle relative to local tangent (deg, 0 = tangential, + = outward radial) */
  launchDirectionDeg?: number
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
  requiresLaunch: boolean
  /** Guaranteed starting state that does NOT pass check() */
  initial: OrbitLabSnapshot
  check: (snap: OrbitLabSnapshot) => boolean
  diagnose: (snap: OrbitLabSnapshot) => string
}

const EARTH = BODIES.earth

/** Reference orbit used in mission 2 ("double-period") */
export const REF_ALTITUDE_KM = 600
export const REF_RADIUS_M = EARTH.radiusM + REF_ALTITUDE_KM * 1000
export const REF_PERIOD_S = CircularOrbit.period(EARTH.massKg, REF_RADIUS_M)

/** Unknown planet true mass used in mission 4 (hidden from UI before submit!) */
export const UNKNOWN_PLANET_MASS_KG = 3.2e24

/** Pre-generated Kepler measurements for mission 4 (derived purely from engine) */
export const UNKNOWN_PLANET_DATASET = buildKeplerExperimentDataset(
  UNKNOWN_PLANET_MASS_KG,
  [1.0e7, 1.5e7, 1.95e7],
  ["القمر 1", "القمر 2", "القمر 3"]
)

function snapshotToSim(snap: OrbitLabSnapshot) {
  const initial = launchStateFromPolar({
    centralBodyId: snap.bodyId ?? "earth",
    altitudeM: snap.altitudeKm * 1000,
    speedMps: snap.launchSpeedKms * 1000,
    directionDeg: snap.launchDirectionDeg ?? 0,
    prograde: snap.prograde,
    satelliteMassKg: snap.satMassKg,
  })
  return solveOrbitFromState(initial)
}

function getEffectiveInclination(snap: OrbitLabSnapshot): number {
  return snap.inclinationDeg ?? snap.latitudeDeg
}

export const ORBIT_MISSIONS: OrbitMissionSpec[] = [
  {
    id: "circular-800km",
    title: "ضع القمر في مدار دائري على ارتفاع 800 km",
    goal: "اضبط الارتفاع قريباً من 800 km والسرعة المماسية حتى يصبح المدار دائرياً، ثم أطلق.",
    whyQuestion:
      "لماذا بقي دائرياً؟ لأن السرعة المماسية تساوي تماماً √(GM/r) عند ذلك الارتفاع.",
    requiresLaunch: true,
    initial: {
      bodyId: "earth",
      altitudeKm: 400,
      launchSpeedKms: 5.5,
      satMassKg: 500,
      latitudeDeg: 0,
      inclinationDeg: 0,
      launchDirectionDeg: 0,
      prograde: true,
      launched: false,
    },
    check: (snap) => {
      if (!snap.launched || snap.bodyId !== "earth") return false
      const sim = snapshotToSim(snap)
      return sim.outcome === "circle" && Math.abs(snap.altitudeKm - 800) <= 40
    },
    diagnose: (snap) => {
      if (snap.bodyId !== "earth") return "اختر الأرض كجسم مركزي لهذه المهمة."
      if (Math.abs(snap.altitudeKm - 800) > 40) {
        return snap.altitudeKm < 800
          ? "ارفع الارتفاع ليصبح قريباً من 800 km."
          : "اخفض الارتفاع ليصبح قريباً من 800 km."
      }
      const sim = snapshotToSim(snap)
      if (Math.abs(snap.launchDirectionDeg ?? 0) > 2) {
        return "أعد زاوية الإطلاق إلى الاتجاه المماسي (0°)."
      }
      if (sim.outcome !== "circle") {
        const r = EARTH.radiusM + snap.altitudeKm * 1000
        const vCirc = CircularOrbit.orbitalSpeed(EARTH.massKg, r) / 1000
        return snap.launchSpeedKms < vCirc
          ? "زد السرعة المماسية حتى تقترب من السرعة الدائرية v_c."
          : "اخفض السرعة المماسية حتى تقترب من السرعة الدائرية v_c."
      }
      if (!snap.launched) return "الإعدادات صحيحة؛ اضغط «إطلاق» لإكمال المهمة."
      return "تم إنجاز المهمة."
    },
  },
  {
    id: "double-period",
    title: "ضاعف الدور: أين يجب أن يكون؟",
    goal: "ارفع الارتفاع واضبط السرعة الدائرية ليصبح الدور ضعف دور مدار 600 km.",
    whyQuestion:
      "وفق قانون كبلر الثالث T² ∝ r³، لمضاعفة الدور يجب ضرب نصف القطر في ∛4 ≈ 1,59.",
    requiresLaunch: true,
    initial: {
      bodyId: "earth",
      altitudeKm: 600,
      launchSpeedKms: 7.56,
      satMassKg: 500,
      latitudeDeg: 0,
      inclinationDeg: 0,
      launchDirectionDeg: 0,
      prograde: true,
      launched: false,
    },
    check: (snap) => {
      if (!snap.launched || snap.bodyId !== "earth") return false
      const sim = snapshotToSim(snap)
      if (sim.outcome !== "circle" || sim.elements.periodS === null) return false
      const ratio = sim.elements.periodS / REF_PERIOD_S
      return Math.abs(ratio - 2) <= 0.08
    },
    diagnose: (snap) => {
      if (snap.bodyId !== "earth") return "اختر الأرض كجسم مركزي لهذه المهمة."
      const sim = snapshotToSim(snap)
      if (sim.outcome !== "circle" || sim.elements.periodS === null) {
        return "اضبط السرعة لتكون قريبة من السرعة الدائرية v_c عند الارتفاع الحالي."
      }
      const ratio = sim.elements.periodS / REF_PERIOD_S
      if (ratio < 1.92) {
        return `الدور الحالي يساوي ${ratio.toFixed(2).replace(".", ",")}× الدور المرجعي؛ ارفع الارتفاع أكثر.`
      }
      if (ratio > 2.08) {
        return `الدور الحالي يساوي ${ratio.toFixed(2).replace(".", ",")}× الدور المرجعي؛ اخفض الارتفاع قليلاً.`
      }
      if (!snap.launched) return "الإعدادات صحيحة؛ اضغط «إطلاق» لإكمال المهمة."
      return "تم إنجاز المهمة."
    },
  },
  {
    id: "geo-algiers",
    title: "ثبّت قمراً فوق الجزائر العاصمة",
    goal: "حاول تثبيت القمر فوق الجزائر (36° شمالاً). ستكتشف الشرط الذي لا يمكن كسره!",
    whyQuestion:
      "لا يبقى القمر ثابتاً فوق الجزائر لأن مداره يجب أن يكون في مستوى خط الاستواء (0°).",
    requiresLaunch: true,
    initial: {
      bodyId: "earth",
      altitudeKm: 12000,
      launchSpeedKms: 4.5,
      satMassKg: 1000,
      latitudeDeg: 36,
      inclinationDeg: 36,
      launchDirectionDeg: 0,
      prograde: false,
      launched: false,
    },
    check: (snap) => {
      if (!snap.launched || snap.bodyId !== "earth") return false
      const sim = snapshotToSim(snap)
      const geo = evaluateGeostationary({
        body: EARTH,
        isNearCircular: sim.outcome === "circle",
        periodS: sim.elements.periodS,
        inclinationDeg: getEffectiveInclination(snap),
        prograde: snap.prograde,
      })
      return geo.isGeostationary
    },
    diagnose: (snap) => {
      if (snap.bodyId !== "earth") return "اختر الأرض لدراسة المدار الجيومستقر."
      const sim = snapshotToSim(snap)
      const inc = getEffectiveInclination(snap)
      const geo = evaluateGeostationary({
        body: EARTH,
        isNearCircular: sim.outcome === "circle",
        periodS: sim.elements.periodS,
        inclinationDeg: inc,
        prograde: snap.prograde,
      })
      if (!geo.equatorialOk) {
        return `المدار مائل بزاوية ${Math.abs(inc).toFixed(0)}° فينجرف شمالاً وجنوباً. اجعل الميل في مستوى خط الاستواء (0°).`
      }
      if (!geo.progradeOk) {
        return "القمر يدور عكس دوران الأرض فينجرف سريعاً. اختر نفس جهة دوران الأرض."
      }
      if (!geo.circularOk) {
        return "اضبط السرعة لتشكيل مدار دائري عند الارتفاع الجيومستقر."
      }
      if (!geo.periodOk) {
        const tHours = sim.elements.periodS ? sim.elements.periodS / 3600 : null
        return tHours !== null
          ? `الدور الحالي (${tHours.toFixed(1).replace(".", ",")} h) لا يساوي دور الأرض النجمي. عدّل الارتفاع.`
          : "اختر ارتفاعاً يحقق مداراً دائرياً بدور يساوي دور الأرض."
      }
      if (!snap.launched) return "تحققت الشروط الثلاثة! اضغط «إطلاق» وتأكّد من ثبات المسار الأرضي."
      return "تم إنجاز المهمة."
    },
  },
  {
    id: "weigh-unknown-planet",
    title: "احسب كتلة كوكب مجهول من قمرين",
    goal: "استعمل ميل بيان T² بدلالة r³ لإيجاد كتلة الكوكب المجهول بدقة ±3%.",
    whyQuestion:
      "لأن ميل المستقيم يساوي 4π²/(GM)، نستنتج كتلة الكوكب مباشرة دون لمسه.",
    requiresLaunch: false,
    initial: {
      bodyId: "earth",
      altitudeKm: 1000,
      launchSpeedKms: 7.35,
      satMassKg: 500,
      latitudeDeg: 0,
      inclinationDeg: 0,
      launchDirectionDeg: 0,
      prograde: true,
      launched: false,
      planetMassGuessKg: undefined,
    },
    check: (snap) => {
      if (
        snap.planetMassGuessKg === undefined ||
        !Number.isFinite(snap.planetMassGuessKg) ||
        snap.planetMassGuessKg <= 0
      ) {
        return false
      }
      const relErr =
        Math.abs(snap.planetMassGuessKg - UNKNOWN_PLANET_MASS_KG) /
        UNKNOWN_PLANET_MASS_KG
      return relErr <= 0.03
    },
    diagnose: (snap) => {
      if (
        snap.planetMassGuessKg === undefined ||
        !Number.isFinite(snap.planetMassGuessKg)
      ) {
        return "اقرأ ميل مستقيم T² بدلالة r³ من البيان ثم احسب M = 4π²/(G × الميل)."
      }
      const relErr =
        Math.abs(snap.planetMassGuessKg - UNKNOWN_PLANET_MASS_KG) /
        UNKNOWN_PLANET_MASS_KG
      if (relErr > 0.03) {
        return snap.planetMassGuessKg > UNKNOWN_PLANET_MASS_KG
          ? "القيمة أكبر من المطلوب؛ راجع قوى العشرة في المحورين وقيمة الميل."
          : "القيمة أصغر من المطلوب؛ تأكّد من حساب الميل بالوحدات الدولية (s²/m³)."
      }
      return "تم إنجاز المهمة."
    },
  },
  {
    id: "periapsis-double-apoapsis",
    title: "اجعل سرعته عند الحضيض ضعف سرعته عند الأوج",
    goal: "اختر سرعة مماسية أكبر من السرعة الدائرية ليتشكل مدار إهليلجي يحقق v_p / v_a ≈ 2، ثم أطلق.",
    whyQuestion:
      "من قانون كبلر الثاني r_p·v_p = r_a·v_a، إذن v_p = 2 v_a تعني أن الأوج يبعد ضعف بعد الحضيض.",
    requiresLaunch: true,
    initial: {
      bodyId: "earth",
      altitudeKm: 500,
      launchSpeedKms: 7.6,
      satMassKg: 500,
      latitudeDeg: 0,
      inclinationDeg: 0,
      launchDirectionDeg: 0,
      prograde: true,
      launched: false,
    },
    check: (snap) => {
      if (!snap.launched || snap.bodyId !== "earth") return false
      const sim = snapshotToSim(snap)
      if (
        sim.outcome !== "ellipse" ||
        sim.elements.periapsisM === null ||
        sim.elements.apoapsisM === null ||
        sim.elements.periapsisM <= 0
      ) {
        return false
      }
      const hAbs = Math.abs(sim.elements.specificAngularMomentumM2PerS)
      const vPeri = hAbs / sim.elements.periapsisM
      const vApo = hAbs / sim.elements.apoapsisM
      if (vApo <= 0) return false
      const ratio = vPeri / vApo
      return Math.abs(ratio - 2) <= 0.12
    },
    diagnose: (snap) => {
      if (snap.bodyId !== "earth") return "اختر الأرض كجسم مركزي لهذه المهمة."
      const sim = snapshotToSim(snap)
      if (sim.outcome === "impact") {
        return "المدار يصطدم بسطح الأرض؛ زد السرعة الابتدائية."
      }
      if (sim.outcome === "escape") {
        return "السرعة تجاوزت سرعة الإفلات؛ اخفضها لتعود إلى مدار إهليلجي مغلق."
      }
      if (sim.outcome === "circle") {
        return "المدار دائري حالياً (v_p/v_a ≈ 1)؛ زد السرعة المماسية لتشكيل مدار إهليلجي."
      }
      if (sim.elements.periapsisM && sim.elements.apoapsisM) {
        const ratio = sim.elements.apoapsisM / sim.elements.periapsisM
        if (ratio < 1.88) {
          return `النسبة الحالية v_p/v_a ≈ ${ratio.toFixed(2).replace(".", ",")}؛ زد السرعة قليلاً.`
        }
        if (ratio > 2.12) {
          return `النسبة الحالية v_p/v_a ≈ ${ratio.toFixed(2).replace(".", ",")}؛ اخفض السرعة قليلاً.`
        }
      }
      if (!snap.launched) return "النسبة ممتازة؛ اضغط «إطلاق» لإكمال المهمة."
      return "تم إنجاز المهمة."
    },
  },
]

export function getOrbitMission(id: OrbitMissionId): OrbitMissionSpec {
  return ORBIT_MISSIONS.find((m) => m.id === id) ?? ORBIT_MISSIONS[0]
}
