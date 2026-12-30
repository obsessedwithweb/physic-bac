import { describe, expect, it } from "vitest"

import { generateE10, E10_CANONICAL } from "@/engine/generate/e10"
import { diagnoseValue, E10_MISTAKE_RULES } from "@/engine/diagnose"
import { checkStep } from "@/engine/checker"
import { F2 } from "@/engine/patterns/f2"
import { F9 } from "@/engine/patterns/f9"
import { isWithinBand, aOfVSeries } from "@/engine/measure/graph"
import {
  createInitialProgress,
  exportProgress,
  importProgress,
  nextReviewDays,
  recordAttempt,
} from "@/engine/mastery"

describe("E10 variant generator", () => {
  it("produces deterministic variants for the same seed and preserves canonical E10", () => {
    expect(E10_CANONICAL.m).toBe(100)
    expect(E10_CANONICAL.k).toBe(80)
    expect(E10_CANONICAL.g).toBe(10)

    const a = generateE10(42)
    const b = generateE10(42)
    expect(a).toEqual(b)
  })

  it("satisfies physics, readability, and distinct-mistake constraints across 1,000 seeds", () => {
    for (let seed = 1; seed <= 1000; seed++) {
      const v = generateE10(seed)
      const { m, k, g } = v.params
      expect(m).toBeGreaterThan(0)
      expect(k).toBeGreaterThan(0)
      expect([9.8, 9.81, 10]).toContain(g)
      expect(v.derived.v_lim.value).toBeGreaterThan(0)
      expect(v.derived.tau.value).toBeGreaterThan(0)

      // Graph readings must land cleanly on grid or half-grid multiples
      const stepV = v.graph.xMajorStep / 2
      expect(
        Math.abs(
          v.derived.v_lim.value / stepV -
            Math.round(v.derived.v_lim.value / stepV)
        )
      ).toBeLessThan(1e-6)

      // Mistake outputs for slope A must stay pairwise distinguishable
      const slopeRules = [
        E10_MISTAKE_RULES.lostSignOfA(),
        E10_MISTAKE_RULES.didNotDivideByMForA(),
        E10_MISTAKE_RULES.swappedInterceptAndSlopeForA(),
        E10_MISTAKE_RULES.readGridSquaresNotUnitsForA(v.graph),
      ]
      const values = [
        v.derived.A.value,
        ...slopeRules.map((r) => r.compute(v.params) as number),
      ]
      for (let i = 0; i < values.length; i++) {
        for (let j = i + 1; j < values.length; j++) {
          expect(Math.abs(values[i] - values[j])).toBeGreaterThan(1e-3)
        }
      }
    }
  })
})

describe("mistake diagnosis isolation", () => {
  it("fires each rule on its own wrong value and on no other", () => {
    const v = generateE10(0)
    const rules = [
      E10_MISTAKE_RULES.lostSignOfA(),
      E10_MISTAKE_RULES.didNotDivideByMForA(),
      E10_MISTAKE_RULES.swappedInterceptAndSlopeForA(),
      E10_MISTAKE_RULES.readGridSquaresNotUnitsForA(v.graph),
    ]

    for (const rule of rules) {
      const wrongVal = rule.compute(v.params) as number
      const match = diagnoseValue(wrongVal, rules, v.params, 0.03)
      expect(match?.id).toBe(rule.id)
    }

    // Correct value must trigger no diagnosis
    expect(diagnoseValue(v.derived.A.value, rules, v.params, 0.03)).toBeNull()
  })
})

describe("measurement layer and F2/F9 checkers", () => {
  it("computes a = f(v) line and validates ReadingTolerance band", () => {
    const v = generateE10(0)
    const series = aOfVSeries(v.params)
    expect(series[0]).toEqual({ x: 0, y: 10 })
    expect(series[series.length - 1].x).toBeCloseTo(12.5, 6)
    expect(series[series.length - 1].y).toBeCloseTo(0, 6)

    expect(isWithinBand(12.3, 12.5, v.graph.vTolerance)).toBe(true)
    expect(isWithinBand(14.5, 12.5, v.graph.vTolerance)).toBe(false)
  })

  it("checks F2 steps including added-buoyancy and lost-sign-of-A diagnoses", () => {
    const ctx = generateE10(0)
    const steps = F2.steps(ctx)
    expect(steps.map((s) => s.kind)).toEqual([
      "choose-system",
      "choose-frame",
      "place-forces",
      "pick-law",
      "project",
      "build-equation",
      "conclude",
    ])

    const forcesStep = steps[2]
    expect(checkStep(forcesStep, ["P", "f"]).correct).toBe(true)
    const addedPi = checkStep(forcesStep, ["P", "f", "Pi"])
    expect(addedPi.correct).toBe(false)
    expect(addedPi.diagnosis?.id).toBe("added-buoyancy-when-neglected")

    const concludeStep = steps[6]
    expect(
      checkStep(concludeStep, { A: -0.8, B: 10 }, ctx.params).correct
    ).toBe(true)
    const lostSign = checkStep(concludeStep, { A: 0.8, B: 10 }, ctx.params)
    expect(lostSign.correct).toBe(false)
    expect(lostSign.diagnosis?.id).toBe("lost-sign-of-a")
  })

  it("checks F9 graph-reading steps with band tolerance and swap diagnosis", () => {
    const ctx = generateE10(0)
    const steps = F9.steps(ctx)
    expect(steps.length).toBeGreaterThanOrEqual(3)

    const gStep = steps[0]
    expect(checkStep(gStep, 10, ctx.params).correct).toBe(true)
    expect(checkStep(gStep, 9.9, ctx.params).correct).toBe(true)

    const vlStep = steps[1]
    expect(checkStep(vlStep, 12.5, ctx.params).correct).toBe(true)
    const swapped = checkStep(vlStep, 10, ctx.params)
    expect(swapped.correct).toBe(false)
    expect(swapped.diagnosis?.id).toBe("swapped-intercept-and-slope")
  })
})

describe("mastery state and export/import", () => {
  it("progresses new -> seen -> guided -> solo -> mastered and drops on failure", () => {
    let p = createInitialProgress()
    expect(p.patterns.F2?.level ?? "new").toBe("new")

    p = recordAttempt(p, "F2", { mode: "watch", solved: true, hintsUsed: 0 })
    expect(p.patterns.F2.level).toBe("seen")

    p = recordAttempt(p, "F2", { mode: "faded", solved: true, hintsUsed: 1 })
    expect(p.patterns.F2.level).toBe("guided")

    p = recordAttempt(p, "F2", { mode: "solve", solved: true, hintsUsed: 0 })
    expect(p.patterns.F2.level).toBe("solo")
    expect(p.patterns.F2.consecutiveUnhinted).toBe(1)

    p = recordAttempt(p, "F2", { mode: "solve", solved: true, hintsUsed: 0 })
    expect(p.patterns.F2.level).toBe("mastered")
    expect(p.patterns.F2.consecutiveUnhinted).toBe(2)

    p = recordAttempt(p, "F2", {
      mode: "solve",
      solved: false,
      hintsUsed: 0,
      mistakeId: "lost-sign-of-a",
    })
    expect(p.patterns.F2.level).toBe("solo")
    expect(p.patterns.F2.consecutiveUnhinted).toBe(0)
    expect(p.patterns.F2.mistakesHit).toContain("lost-sign-of-a")

    expect(nextReviewDays(1)).toBe(1)
    expect(nextReviewDays(2)).toBe(3)
    expect(nextReviewDays(3)).toBe(7)
    expect(nextReviewDays(4)).toBe(16)

    const code = exportProgress(p)
    expect(importProgress(code)).toEqual(p)
    expect(importProgress("not-valid-code")).toBeNull()
  })
})
