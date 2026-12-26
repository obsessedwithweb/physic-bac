import type { DiagnosisResult, MistakeRule, SceneRef } from "@/engine/diagnose"
import type { E10Variant } from "@/engine/generate/e10"

export type PatternMode = "watch" | "faded" | "solve"

export type StepKind =
  | "choose-system"
  | "choose-frame"
  | "place-forces"
  | "pick-law"
  | "project"
  | "build-equation"
  | "substitute"
  | "compute"
  | "read-graph"
  | "conclude"

export interface ChoiceOption {
  id: string
  labelAr: string
  tex?: string
  diagnosis?: DiagnosisResult
}

export type InteractionSpec =
  | {
      type: "choice"
      options: ChoiceOption[]
    }
  | {
      type: "multi-select"
      options: ChoiceOption[]
      diagnoseSet?: (selected: string[]) => DiagnosisResult | null
    }
  | {
      type: "signs"
      terms: Array<{ id: string; tex: string; labelAr: string }>
    }
  | {
      type: "number"
      labelAr: string
      tex: string
      unit: string
      tolerance: number
      placeholder?: string
    }
  | {
      type: "number-pair"
      fields: Array<{
        key: string
        labelAr: string
        tex: string
        unit: string
        tolerance: number
      }>
    }

export type ExpectedValue =
  | string
  | string[]
  | Record<string, "+" | "-">
  | number
  | Record<string, number>

export interface Step {
  id: string
  kind: StepKind
  titleAr: string
  promptAr: string
  interaction: InteractionSpec
  expected: ExpectedValue
  /** Symbolic / worked display shown in watch mode or after solving */
  solutionTex?: string
  solutionAr: string
  /** Fixed 4-level hint ladder (PLAN.md 7.3) */
  hints: [string, string, string, string]
  highlight: SceneRef[]
  diagnose: MistakeRule[]
}

export interface Pattern<Ctx = E10Variant> {
  id: string
  titleAr: string
  triggers: string[]
  notToConfuseWith: string[]
  needs: string[]
  gives: string[]
  visual: "falling-body"
  steps(ctx: Ctx): Step[]
  recipeAr: string[]
}
