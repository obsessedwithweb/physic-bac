import { z } from "zod"

export const FALL_FIGURES = [
  "parachutist",
  "vt-plot",
  "av-plot",
  "split-vt",
  "forces",
  "buoyancy-sphere",
  "mass-k-vt",
  "graph-workshop",
  "vacuum-compare",
] as const

export const PLANE_FIGURES = [
  "flat-surface",
  "incline-scene",
  "angled-pull",
  "cart-pendulum",
  "two-skaters",
  "energy-bars",
  "plane-vt",
  "chrono-dots",
  "plane-lab-mission",
] as const

export const ORBIT_FIGURES = [
  "orbit-cannon",
  "orbit-gravity",
  "orbit-centripetal",
  "orbit-speed",
  "orbit-kepler-plot",
  "orbit-frames",
  "orbit-geostationary",
  "orbit-ellipse-areas",
  "orbit-lab-mission",
  "orbit-teach",
] as const

export const lessonChoiceSchema = z.object({
  id: z.string(),
  label: z.string(),
  curve: z.enum(["linear", "asym", "down", "flat"]).optional(),
  correct: z.boolean().default(false),
  feedback: z.string(),
})

export const exploreControlSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("slider"),
    key: z.enum([
      "m",
      "k",
      "submersion",
      "frictionN",
      "angleDeg",
      "pullAngleDeg",
      "cartAccel",
      "posFrac",
      "altitudeKm",
      "launchSpeedKms",
      "satMassKg",
      "eccentricity",
    ]),
    symbol: z.string(),
    label: z.string(),
    unit: z.string(),
    min: z.number(),
    max: z.number(),
    step: z.number(),
    initial: z.number(),
  }),
  z.object({
    kind: z.literal("toggle"),
    key: z.enum([
      "vacuum",
      "tangent",
      "asymptote",
      "tau",
      "buoyancy",
      "busView",
      "splitP",
      "pushSkaters",
      "systemEarth",
      "showGravity",
      "showVelocity",
      "helioView",
      "equatorialPlane",
    ]),
    labelOn: z.string(),
    labelOff: z.string(),
    initial: z.boolean().default(false),
  }),
])

export const exploreGoalSchema = z.object({
  label: z.string(),
  /** Key in explore state to check */
  key: z.enum([
    "frictionN",
    "angleDeg",
    "pullAngleDeg",
    "cartAccel",
    "posFrac",
    "busView",
    "splitP",
    "pushSkaters",
    "systemEarth",
    "altitudeKm",
    "launchSpeedKms",
    "satMassKg",
    "eccentricity",
    "showGravity",
    "showVelocity",
    "helioView",
    "equatorialPlane",
    "m",
    "k",
    "submersion",
    "vacuum",
  ]),
  op: z.enum(["eq", "lte", "gte"]),
  target: z.union([z.number(), z.boolean()]),
  doneLabel: z.string(),
})

export const lessonScreenSchema = z.object({
  id: z.string(),
  type: z.enum([
    "hook",
    "predict",
    "explore",
    "name",
    "check",
    "worked",
    "mission",
    "teach",
    "recap",
  ]),
  eyebrow: z.string(),
  title: z.string(),
  body: z.string().optional(),
  formula: z.string().optional(),
  mascotMood: z.enum(["curious", "think", "happy"]).default("curious"),
  /** No default! Every screen must declare a valid figure for its topic or fail the build. */
  figure: z.enum([...FALL_FIGURES, ...PLANE_FIGURES, ...ORBIT_FIGURES]),
  choices: z.array(lessonChoiceSchema).optional(),
  exploreParam: z
    .object({
      symbol: z.string(),
      label: z.string(),
      unit: z.string(),
      min: z.number(),
      max: z.number(),
      step: z.number(),
      initial: z.number(),
    })
    .optional(),
  exploreControls: z.array(exploreControlSchema).optional(),
  exploreGoal: exploreGoalSchema.optional(),
  /** Optional embedded Plane lab mission shown on recap screens */
  missionId: z
    .enum([
      "keep-static",
      "wood-incline-slide",
      "ice-frictionless",
      "split-weight-slide",
      "compare-wood-rubber",
      "strobe-acceleration",
    ])
    .optional(),
  /** Optional embedded Orbit lab mission */
  orbitMissionId: z
    .enum([
      "circular-800km",
      "double-period",
      "geo-algiers",
      "weigh-unknown-planet",
      "periapsis-double-apoapsis",
    ])
    .optional(),
  /** Optional embedded «علّمه» teach-back item */
  teachId: z
    .enum([
      "no-gravity-in-orbit",
      "centrifugal-force",
      "heavier-faster",
      "any-24h-geo",
      "ellipse-const-speed",
    ])
    .optional(),
  workedSteps: z
    .array(
      z.object({
        label: z.string(),
        tex: z.string().optional(),
      })
    )
    .optional(),
  recipeSteps: z.array(z.string()).optional(),
  ctaLabel: z.string().optional(),
})

const FALL_SET = new Set<string>(FALL_FIGURES)
const PLANE_SET = new Set<string>(PLANE_FIGURES)
const ORBIT_SET = new Set<string>(ORBIT_FIGURES)

export const lessonSchema = z
  .object({
    id: z.string(),
    slug: z.string(),
    order: z.number().int().positive(),
    chapterSlug: z.string(),
    topic: z.enum(["fall", "plane", "orbits"]),
    title: z.string(),
    subtitle: z.string(),
    nextHref: z.string(),
    nextLabel: z.string(),
    screens: z.array(lessonScreenSchema).min(6).max(10),
  })
  .superRefine((lesson, ctx) => {
    const allowed =
      lesson.topic === "fall"
        ? FALL_SET
        : lesson.topic === "plane"
          ? PLANE_SET
          : ORBIT_SET
    lesson.screens.forEach((screen, idx) => {
      if (!allowed.has(screen.figure)) {
        ctx.addIssue({
          code: "custom",
          path: ["screens", idx, "figure"],
          message: `Figure "${screen.figure}" is not allowed in topic "${lesson.topic}" (screen "${screen.id}").`,
        })
      }
      if (
        (lesson.topic === "plane" || lesson.topic === "orbits") &&
        screen.type === "explore" &&
        !screen.exploreGoal
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["screens", idx, "exploreGoal"],
          message: `${lesson.topic} explore screen "${screen.id}" must declare an exploreGoal.`,
        })
      }
      if (
        lesson.topic === "orbits" &&
        screen.type === "mission" &&
        !screen.orbitMissionId
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["screens", idx, "orbitMissionId"],
          message: `Orbit mission screen "${screen.id}" must declare an orbitMissionId.`,
        })
      }
      if (
        lesson.topic === "orbits" &&
        screen.type === "teach" &&
        !screen.teachId
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["screens", idx, "teachId"],
          message: `Orbit teach screen "${screen.id}" must declare a teachId.`,
        })
      }
    })
  })

export type LessonData = z.infer<typeof lessonSchema>
export type LessonScreen = z.infer<typeof lessonScreenSchema>
export type LessonChoice = z.infer<typeof lessonChoiceSchema>
export type ExploreGoal = z.infer<typeof exploreGoalSchema>
