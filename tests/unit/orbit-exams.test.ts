import { describe, expect, it } from "vitest"

import { getOrbitExamBySlug, ORBIT_EXAMS } from "@/lib/orbit-exams"

const FORBIDDEN_CODE = /\b(F\d+|S\d+|P\d+|J\d+|E\d+)\b/

describe("Satellites Stage 4 — 17 exam exercises", () => {
  it("contains all 17 satellite exercises with unique slugs and questions", () => {
    expect(ORBIT_EXAMS).toHaveLength(17)
    const slugs = new Set(ORBIT_EXAMS.map((e) => e.slug))
    expect(slugs.size).toBe(17)
    for (const ex of ORBIT_EXAMS) {
      expect(ex.questions.length, `${ex.slug} needs questions`).toBeGreaterThanOrEqual(2)
    }
  })

  it("contains zero internal codes or stage labels in student-visible text", () => {
    for (const ex of ORBIT_EXAMS) {
      const texts = [
        ex.titleAr,
        ex.headerLabel,
        ex.statementBodyAr,
        ex.noteAr ?? "",
        ...ex.questions.flatMap((q) => {
          if (q.kind === "numeric") return [q.promptAr, q.hintAr]
          if (q.kind === "choice")
            return [q.promptAr, q.hintAr, ...q.choices.flatMap((c) => [c.label, c.feedback])]
          if (q.kind === "multi")
            return [q.promptAr, q.hintAr, q.successFeedbackAr, ...q.options.map((o) => o.label)]
          return [q.promptAr, q.hintAr, q.successFeedbackAr, ...q.tiles.map((t) => t.text)]
        }),
      ]
      for (const t of texts) {
        expect(t, `${ex.slug}: "${t}"`).not.toMatch(FORBIDDEN_CODE)
        expect(t, `${ex.slug}: "${t}"`).not.toContain("المرحلة")
      }
    }
  })

  it("enforces docs/verification.md special rules (E08, E09, E28, E45, E57, E60)", () => {
    // E08: no mgh energy question
    const e08 = getOrbitExamBySlug("galileo-navigation-satellite")!
    expect(e08.questions.map((q) => q.id)).toEqual(["a", "v", "T"])

    // E09: F ≈ 447 N (not 646 N) and rejects centrifugal force
    const e09 = getOrbitExamBySlug("geostationary-earth-satellite")!
    const fQ = e09.questions.find((q) => q.id === "F")!
    expect(fQ.kind).toBe("numeric")
    if (fQ.kind === "numeric") {
      expect(fQ.expected).toBeGreaterThan(440)
      expect(fQ.expected).toBeLessThan(455)
    }

    // E28: all 3 geostationary conditions
    const e28 = getOrbitExamBySlug("three-geostationary-conditions")!
    const multiQ = e28.questions.find((q) => q.kind === "multi")!
    expect(multiQ.kind).toBe("multi")
    if (multiQ.kind === "multi") {
      expect(multiQ.options.filter((o) => o.correct)).toHaveLength(3)
    }

    // E45: corrected Jupiter radius ~7.78e11 m
    const e45 = getOrbitExamBySlug("jupiter-orbit-typo-check")!
    const rQ = e45.questions.find((q) => q.id === "r-jupiter")!
    expect(rQ.kind).toBe("numeric")
    if (rQ.kind === "numeric") {
      expect(rQ.expected / 1e11).toBeCloseTo(7.78, 1)
    }

    // E57: exact ellipse speeds ~10.30 km/s and ~1.41 km/s
    const e57 = getOrbitExamBySlug("alcomsat-ellipse-vs-circle")!
    const vp = e57.questions.find((q) => q.id === "vp-exact")!
    const va = e57.questions.find((q) => q.id === "va-exact")!
    if (vp.kind === "numeric" && va.kind === "numeric") {
      expect(vp.expected).toBeCloseTo(10.3, 1)
      expect(va.expected).toBeCloseTo(1.41, 1)
    }

    // E60: GM = 4.0e14 m³/s²
    const e60 = getOrbitExamBySlug("alcomsat-v2-inverse-r")!
    const gmQ = e60.questions.find((q) => q.id === "GM")!
    if (gmQ.kind === "numeric") {
      expect(gmQ.expected).toBeCloseTo(4.0e14, -12)
    }
  })
})
