import { Plane } from "@/engine/physics/plane"

export type SurfaceId = "ice" | "wood" | "rubber"

export interface SurfaceSpec {
  id: SurfaceId
  labelAr: string
  frictionN: number
}

export const PLANE_SURFACES: SurfaceSpec[] = [
  { id: "ice", labelAr: "جليد", frictionN: 0 },
  { id: "wood", labelAr: "خشب", frictionN: 4 },
  { id: "rubber", labelAr: "مطاط", frictionN: 12 },
]

export interface PlaneLabSnapshot {
  angleDeg: number
  surfaceId: SurfaceId
  splitP: boolean
  launched: boolean
  massKg: number
  g: number
  lengthM: number
}

export type PlaneMissionId =
  | "keep-static"
  | "wood-incline-slide"
  | "ice-frictionless"
  | "split-weight-slide"
  | "compare-wood-rubber"
  | "strobe-acceleration"

export interface PlaneMissionSpec {
  id: PlaneMissionId
  title: string
  goal: string
  whyQuestion: string
  /** Guaranteed starting state that does NOT pass check() */
  initial: PlaneLabSnapshot
  check: (snap: PlaneLabSnapshot) => boolean
}

export function getFrictionForSurface(id: SurfaceId): number {
  return PLANE_SURFACES.find((s) => s.id === id)?.frictionN ?? 4
}

export function snapshotToParams(snap: PlaneLabSnapshot) {
  return {
    angleDeg: snap.angleDeg,
    massKg: snap.massKg,
    g: snap.g,
    frictionN: getFrictionForSurface(snap.surfaceId),
    lengthM: snap.lengthM,
  }
}

export const PLANE_MISSIONS: PlaneMissionSpec[] = [
  {
    id: "keep-static",
    title: "أوقف الصندوق عند البداية",
    goal: "اختر سطح المطاط وزاوية صغيرة تجعل الصندوق ساكناً تماماً.",
    whyQuestion:
      "لماذا لم ينزلق؟ لأن قوة الاحتكاك الساكن ساوت مركبة الثقل على المحور.",
    initial: {
      angleDeg: 35,
      surfaceId: "wood",
      splitP: false,
      launched: false,
      massKg: 2,
      g: 10,
      lengthM: 4,
    },
    check: (snap) => {
      const f = Plane.forces(snapshotToParams(snap))
      return f.isStatic && snap.surfaceId !== "ice"
    },
  },
  {
    id: "wood-incline-slide",
    title: "اجعله ينزلق على الخشب",
    goal: "اضبط الزاوية على 30° مع سطح الخشب (4 N) ثم أطلق الصندوق.",
    whyQuestion:
      "لأن مركبة الثقل (10 N) أكبر من قوة الاحتكاك الحركي (4 N)، فتكون محصلة القوى موجبة.",
    initial: {
      angleDeg: 15,
      surfaceId: "rubber",
      splitP: false,
      launched: false,
      massKg: 2,
      g: 10,
      lengthM: 4,
    },
    check: (snap) => {
      const f = Plane.forces(snapshotToParams(snap))
      return (
        snap.surfaceId === "wood" &&
        snap.angleDeg === 30 &&
        snap.launched &&
        !f.isStatic
      )
    },
  },
  {
    id: "ice-frictionless",
    title: "اختبر الجليد دون احتكاك",
    goal: "اختر الجليد (0 N) وأطلق الصندوق لمراقبة التسارع g sin α.",
    whyQuestion:
      "في غياب الاحتكاك يختزل الكتلة من طرفي المعادلة ويبقى التسارع g sin α.",
    initial: {
      angleDeg: 25,
      surfaceId: "wood",
      splitP: false,
      launched: false,
      massKg: 2,
      g: 10,
      lengthM: 4,
    },
    check: (snap) => {
      const f = Plane.forces(snapshotToParams(snap))
      return snap.surfaceId === "ice" && f.f === 0 && snap.launched
    },
  },
  {
    id: "split-weight-slide",
    title: "حلّل شعاع الثقل أثناء الانزلاق",
    goal: "فعّل زر «تحليل P» على سطح الخشب بزاوية ≥ 35° ثم أطلق الصندوق.",
    whyQuestion: "المركبة Px = m g sin α هي القوة المحرّكة للصندوق نحو الأسفل.",
    initial: {
      angleDeg: 20,
      surfaceId: "rubber",
      splitP: false,
      launched: false,
      massKg: 2,
      g: 10,
      lengthM: 4,
    },
    check: (snap) => {
      const f = Plane.forces(snapshotToParams(snap))
      return (
        snap.splitP &&
        snap.surfaceId === "wood" &&
        snap.angleDeg >= 35 &&
        snap.launched &&
        !f.isStatic
      )
    },
  },
  {
    id: "compare-wood-rubber",
    title: "وازن الاحتكاك عند 30°",
    goal: "اضبط الزاوية على 30° مع سطح المطاط (12 N) ليتوقف الصندوق رغم الميل.",
    whyQuestion:
      "عند 30° تكون Px = 10 N أقل من حد احتكاك المطاط (12 N)، فيبقى الصندوق ساكناً.",
    initial: {
      angleDeg: 40,
      surfaceId: "ice",
      splitP: false,
      launched: false,
      massKg: 2,
      g: 10,
      lengthM: 4,
    },
    check: (snap) => {
      const f = Plane.forces(snapshotToParams(snap))
      return snap.surfaceId === "rubber" && snap.angleDeg === 30 && f.isStatic
    },
  },
  {
    id: "strobe-acceleration",
    title: "شاهد تباعد صور التسارع",
    goal: "اختر الجليد (0 N) بزاوية ≥ 30° وأطلق الصندوق لمراقبة صور الستروب.",
    whyQuestion:
      "تزايد المسافات بين الصور المتتالية كل 0,25 s يثبت أن الحركة متسارعة بانتظام.",
    initial: {
      angleDeg: 15,
      surfaceId: "rubber",
      splitP: false,
      launched: false,
      massKg: 2,
      g: 10,
      lengthM: 4,
    },
    check: (snap) => {
      const f = Plane.forces(snapshotToParams(snap))
      return (
        snap.surfaceId === "ice" &&
        snap.angleDeg >= 30 &&
        snap.launched &&
        f.a > 4.5
      )
    },
  },
]

export function getPlaneMission(id: PlaneMissionId): PlaneMissionSpec {
  return PLANE_MISSIONS.find((m) => m.id === id) ?? PLANE_MISSIONS[0]
}
