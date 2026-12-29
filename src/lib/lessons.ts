import { z } from "zod"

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
    key: z.enum(["m", "k", "submersion"]),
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
    key: z.enum(["vacuum", "tangent", "asymptote", "tau", "buoyancy"]),
    labelOn: z.string(),
    labelOff: z.string(),
    initial: z.boolean().default(false),
  }),
])

export const lessonScreenSchema = z.object({
  id: z.string(),
  type: z.enum(["hook", "predict", "explore", "name", "check", "worked", "recap"]),
  eyebrow: z.string(),
  title: z.string(),
  body: z.string().optional(),
  formula: z.string().optional(),
  mascotMood: z.enum(["curious", "think", "happy"]).default("curious"),
  figure: z.enum([
    "parachutist",
    "vt-plot",
    "av-plot",
    "split-vt",
    "forces",
    "buoyancy-sphere",
    "mass-k-vt",
    "graph-workshop",
    "vacuum-compare",
  ]).default("parachutist"),
  choices: z.array(lessonChoiceSchema).optional(),
  exploreParam: z.object({
    symbol: z.string(),
    label: z.string(),
    unit: z.string(),
    min: z.number(),
    max: z.number(),
    step: z.number(),
    initial: z.number(),
  }).optional(),
  exploreControls: z.array(exploreControlSchema).optional(),
  workedSteps: z.array(z.object({
    label: z.string(),
    tex: z.string().optional(),
  })).optional(),
  recipeSteps: z.array(z.string()).optional(),
  ctaLabel: z.string().optional(),
})

export const lessonSchema = z.object({
  id: z.string(),
  slug: z.string(),
  order: z.number().int().positive(),
  chapterSlug: z.string(),
  title: z.string(),
  subtitle: z.string(),
  nextHref: z.string(),
  nextLabel: z.string(),
  screens: z.array(lessonScreenSchema).min(6).max(10),
})

export type LessonData = z.infer<typeof lessonSchema>
export type LessonScreen = z.infer<typeof lessonScreenSchema>
export type LessonChoice = z.infer<typeof lessonChoiceSchema>
