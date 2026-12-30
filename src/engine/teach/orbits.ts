import type { OrbitLabSnapshot } from "@/engine/missions/orbits"
import { BODIES, CircularOrbit, EllipticOrbit } from "@/engine/physics/orbits"

export type OrbitTeachId =
  | "no-gravity-in-orbit"
  | "centrifugal-force"
  | "heavier-faster"
  | "any-24h-geo"
  | "ellipse-const-speed"

export interface TeachChoice {
  id: string
  label: string
  correct: boolean
  feedback: string
}

export interface OrbitTeachSpec {
  id: OrbitTeachId
  classmateName: string
  claimAr: string
  spotPromptAr: string
  spotChoices: TeachChoice[]
  proofInstructionAr: string
  proofSuccessAr: string
  proofInitial: OrbitLabSnapshot
  checkProof: (snap: OrbitLabSnapshot) => boolean
  tilesPromptAr: string
  sentenceTiles: { id: string; text: string }[]
  correctOrder: string[]
  finalFeedbackAr: string
}

const EARTH = BODIES.earth
const G0 = CircularOrbit.gravityAccel(EARTH.massKg, EARTH.radiusM)

export const ORBIT_TEACH_ITEMS: OrbitTeachSpec[] = [
  {
    id: "no-gravity-in-orbit",
    classmateName: "أمين",
    claimAr: "القمر الصناعي لا يسقط لأنه لا توجد جاذبية هناك!",
    spotPromptAr: "أين الخطأ في كلام أمين؟",
    spotChoices: [
      {
        id: "still-strong",
        label:
          "الجاذبية ما زالت موجودة وقوية في المدار (نحو 89% من قيمتها على الأرض عند 400 km)",
        correct: true,
        feedback:
          "أحسنت! الجاذبية هي القوة الوحيدة التي تجعل القمر يدور حول الأرض.",
      },
      {
        id: "no-air",
        label: "السبب هو عدم وجود الهواء وليس الجاذبية",
        correct: false,
        feedback:
          "غياب الهواء يمنع الاحتكاك، لكنه لا يفسر انحناء المسار نحو الأرض.",
      },
      {
        id: "zero-at-400",
        label: "الجاذبية تنعدم تماماً عند ارتفاع 400 km",
        correct: false,
        feedback: "الجاذبية تتناقص وفق 1/r² ولا تنعدم عند 400 km.",
      },
    ],
    proofInstructionAr:
      "أثبت ذلك في المشهد: اضبط الارتفاع على 400 km ثم أطلق القمر لترى نسبة g/g₀ ≈ 0,89.",
    proofSuccessAr:
      "ممتاز! عند 400 km تبقى الجاذبية قريبة من 89% من شدّتها على سطح الأرض.",
    proofInitial: {
      bodyId: "earth",
      altitudeKm: 2500,
      launchSpeedKms: 6.5,
      satMassKg: 500,
      latitudeDeg: 0,
      prograde: true,
      launched: false,
    },
    checkProof: (snap) => {
      if (!snap.launched) return false
      const r = EARTH.radiusM + snap.altitudeKm * 1000
      const ratio = CircularOrbit.gravityAccel(EARTH.massKg, r) / G0
      return (
        Math.abs(snap.altitudeKm - 400) <= 60 && ratio >= 0.85 && ratio <= 0.92
      )
    },
    tilesPromptAr: "رتّب العبارات لبناء التفسير الصحيح لأمين:",
    sentenceTiles: [
      { id: "t1", text: "الجاذبية ما زالت تؤثر على القمر" },
      { id: "t2", text: "وتجبره على السقوط الدائم نحو الأرض،" },
      { id: "t3", text: "لكن سرعته المماسية الكبيرة تجعل الأرض تنحني تحته." },
    ],
    correctOrder: ["t1", "t2", "t3"],
    finalFeedbackAr:
      "رائع! علّمت أمين أن المدار هو سقوط دائم تحت الجاذبية وحدها.",
  },
  {
    id: "centrifugal-force",
    classmateName: "سلمى",
    claimAr: "القمر يبقى في مداره لأن قوة طاردة مركزية توازن قوة الجذب!",
    spotPromptAr: "ما الخطأ الفيزيائي في تفسير سلمى؟",
    spotChoices: [
      {
        id: "no-centrifugal",
        label:
          "لا توجد قوة طاردة مركزية في مرجع غاليلي؛ الجذب هو القوة الوحيدة",
        correct: true,
        feedback:
          "صحيح! لو تعادلت القوتان لسار القمر في خط مستقيم وفق مبدأ العطالة.",
      },
      {
        id: "centrifugal-bigger",
        label: "القوة الطاردة أكبر قليلاً من الجذب",
        correct: false,
        feedback: "لا توجد قوة طاردة مركزية أصلاً في المرجع الجيومركزي.",
      },
      {
        id: "only-friction",
        label: "الاحتكاك هو الذي يوازن الجذب",
        correct: false,
        feedback: "المدارات العالية شبه خالية من الهواء.",
      },
    ],
    proofInstructionAr:
      "أطلق القمر في مدار دائري (مثلاً 800 km) وتأكد من اتجاه الشعاع الوحيد نحو المركز.",
    proofSuccessAr: "أحسنت! الشعاع الوحيد المؤثر هو قوة جذب الأرض نحو المركز.",
    proofInitial: {
      bodyId: "earth",
      altitudeKm: 800,
      launchSpeedKms: 5.0,
      satMassKg: 500,
      latitudeDeg: 0,
      prograde: true,
      launched: false,
    },
    checkProof: (snap) => {
      if (!snap.launched) return false
      const r = EARTH.radiusM + snap.altitudeKm * 1000
      const orbit = EllipticOrbit.fromLaunch(
        EARTH.massKg,
        EARTH.radiusM,
        r,
        snap.launchSpeedKms * 1000
      )
      return orbit.outcome === "circle"
    },
    tilesPromptAr: "رتّب التفسير الصحيح لسلمى:",
    sentenceTiles: [
      { id: "t1", text: "في المرجع الجيومركزي الغاليلي" },
      { id: "t2", text: "يخضع القمر لقوة جذب الأرض وحدها،" },
      { id: "t3", text: "وهي التي تولّد التسارع الناظمي نحو المركز." },
    ],
    correctOrder: ["t1", "t2", "t3"],
    finalFeedbackAr: "ممتاز! لم تعد القوة الطاردة المركزية تخدعك.",
  },
  {
    id: "heavier-faster",
    classmateName: "يوسف",
    claimAr: "إذا ضاعفنا كتلة القمر الصناعي سيدور بسرعة أكبر!",
    spotPromptAr: "لماذا يخطئ يوسف؟",
    spotChoices: [
      {
        id: "mass-cancels",
        label:
          "الكتلة تختزل من قانون نيوتن الثاني فلا تظهر في عبارة v = √(GM/r)",
        correct: true,
        feedback:
          "صحيح! السرعة المدارية تتعلق بكتلة الكوكب المركزي ونصف القطر فقط.",
      },
      {
        id: "heavier-slower",
        label: "الأثقل يدور أبطأ دائماً",
        correct: false,
        feedback: "الكتلة لا تؤثر على السرعة المدارية إطلاقاً.",
      },
      {
        id: "only-shape",
        label: "السرعة تتعلق بشكل القمر فقط",
        correct: false,
        feedback: "تتعلق بالكتلة المركزية M وبعد القمر r.",
      },
    ],
    proofInstructionAr:
      "غيّر كتلة القمر إلى أكثر من 1500 kg وأطلقه في مدار دائري عند 800 km.",
    proofSuccessAr: "السرعة الدائرية بقيت نفسها رغم زيادة الكتلة!",
    proofInitial: {
      bodyId: "earth",
      altitudeKm: 800,
      launchSpeedKms: 6.0,
      satMassKg: 500,
      latitudeDeg: 0,
      prograde: true,
      launched: false,
    },
    checkProof: (snap) => {
      if (!snap.launched || snap.satMassKg < 1500) return false
      const r = EARTH.radiusM + snap.altitudeKm * 1000
      const orbit = EllipticOrbit.fromLaunch(
        EARTH.massKg,
        EARTH.radiusM,
        r,
        snap.launchSpeedKms * 1000
      )
      return orbit.outcome === "circle"
    },
    tilesPromptAr: "رتّب التفسير الصحيح ليوسف:",
    sentenceTiles: [
      { id: "t1", text: "بتطبيق القانون الثاني لنيوتن" },
      { id: "t2", text: "تختزل كتلة القمر من الطرفين،" },
      { id: "t3", text: "فتبقى السرعة المدارية مستقلّة عن كتلته." },
    ],
    correctOrder: ["t1", "t2", "t3"],
    finalFeedbackAr: "رائع! أوضحت ليوسف استقلال السرعة عن كتلة القمر.",
  },
  {
    id: "any-24h-geo",
    classmateName: "مريم",
    claimAr: "كل قمر دوره 24 ساعة هو قمر جيومستقر!",
    spotPromptAr: "ما الذي نسيته مريم؟",
    spotChoices: [
      {
        id: "three-conds",
        label:
          "الشرطان الآخران: أن يكون في مستوى خط الاستواء ويدور في نفس جهة دوران الأرض",
        correct: true,
        feedback: "صحيح! يجب تحقق الشروط الثلاثة معاً.",
      },
      {
        id: "must-be-heavy",
        label: "يجب أن تكون كتلته كبيرة جداً",
        correct: false,
        feedback: "الكتلة ليست شرطاً للجيومستقر.",
      },
      {
        id: "moon-geo",
        label: "لا يوجد أي شرط إضافي غير الدور",
        correct: false,
        feedback: "قمر مائل عن الاستواء سيتحرك شمالاً وجنوباً في السماء.",
      },
    ],
    proofInstructionAr:
      "أطلق القمر في مدار دائري دوره ≈ 24 h فوق خط الاستواء وبنفس جهة دوران الأرض.",
    proofSuccessAr: "الآن تحققت الشروط الثلاثة معاً!",
    proofInitial: {
      bodyId: "earth",
      altitudeKm: 35786,
      launchSpeedKms: 3.07,
      satMassKg: 1000,
      latitudeDeg: 30,
      prograde: false,
      launched: false,
    },
    checkProof: (snap) => {
      if (!snap.launched) return false
      const r = EARTH.radiusM + snap.altitudeKm * 1000
      const orbit = EllipticOrbit.fromLaunch(
        EARTH.massKg,
        EARTH.radiusM,
        r,
        snap.launchSpeedKms * 1000
      )
      return (
        orbit.outcome === "circle" &&
        Math.abs(orbit.periodS - EARTH.rotationPeriodS) <= 900 &&
        snap.prograde &&
        Math.abs(snap.latitudeDeg) <= 1
      )
    },
    tilesPromptAr: "رتّب شروط القمر الجيومستقر الثلاثة:",
    sentenceTiles: [
      { id: "t1", text: "يدور في مستوى خط الاستواء" },
      { id: "t2", text: "وفي نفس جهة دوران الأرض حول نفسها" },
      { id: "t3", text: "بدور يساوي دور دوران الأرض (≈ 24 h)." },
    ],
    correctOrder: ["t1", "t2", "t3"],
    finalFeedbackAr: "ممتاز! جمعت الشروط الثلاثة كاملة.",
  },
  {
    id: "ellipse-const-speed",
    classmateName: "كريم",
    claimAr: "في المدار الإهليلجي تبقى سرعة الكوكب ثابتة!",
    spotPromptAr: "كيف تردّ على كريم؟",
    spotChoices: [
      {
        id: "faster-near",
        label:
          "السرعة تتغير: تزداد قرب الحضيض وتنقص قرب الأوج وفق قانون المساحات",
        correct: true,
        feedback: "أحسنت! r_p · v_p = r_a · v_a يضمن ثبات المساحة الممسوحة.",
      },
      {
        id: "faster-far",
        label: "السرعة تكون أكبر عند الأوج",
        correct: false,
        feedback: "بالعكس، كلما ابتعد الجسم قلّت سرعته.",
      },
      {
        id: "stops-at-apo",
        label: "يتوقف الكوكب لحظة عند الأوج",
        correct: false,
        feedback: "تبلغ السرعة قيمتها الدنيا لكنها لا تنعدم.",
      },
    ],
    proofInstructionAr:
      "أطلق القمر في مدار إهليلجي واضح (مثلاً بسرعة ≥ 8,6 km/s عند 500 km).",
    proofSuccessAr: "لاحظ تباعد النقاط عند الحضيض وتقاربها عند الأوج!",
    proofInitial: {
      bodyId: "earth",
      altitudeKm: 500,
      launchSpeedKms: 7.6,
      satMassKg: 500,
      latitudeDeg: 0,
      prograde: true,
      launched: false,
    },
    checkProof: (snap) => {
      if (!snap.launched) return false
      const r = EARTH.radiusM + snap.altitudeKm * 1000
      const orbit = EllipticOrbit.fromLaunch(
        EARTH.massKg,
        EARTH.radiusM,
        r,
        snap.launchSpeedKms * 1000
      )
      return orbit.outcome === "ellipse" && orbit.e >= 0.12
    },
    tilesPromptAr: "رتّب التفسير الصحيح لكريم:",
    sentenceTiles: [
      { id: "t1", text: "وفق قانون المساحات لكبلر" },
      { id: "t2", text: "تزداد السرعة كلما اقترب الجسم من البؤرة" },
      { id: "t3", text: "وتنقص كلما ابتعد، مع بقاء r·v ثابتاً." },
    ],
    correctOrder: ["t1", "t2", "t3"],
    finalFeedbackAr: "رائع! علّمت كريم سر قانون كبلر الثاني.",
  },
]

export function getOrbitTeach(id: OrbitTeachId): OrbitTeachSpec {
  return ORBIT_TEACH_ITEMS.find((t) => t.id === id) ?? ORBIT_TEACH_ITEMS[0]
}
