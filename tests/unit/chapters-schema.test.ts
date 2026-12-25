import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { parse } from "yaml"

import { chapterSchema } from "@/schemas/chapter"

describe("chapterSchema", () => {
  it("parses the checked-in mechanics chapter.yaml", () => {
    const filePath = resolve(
      process.cwd(),
      "src/content/chapters/mechanics/chapter.yaml"
    )
    const raw = parse(readFileSync(filePath, "utf8"))
    const result = chapterSchema.safeParse(raw)

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.slug).toBe("mechanics")
      expect(result.data.status).toBe("available")
      expect(result.data.moduleCount).toBe(6)
      expect(result.data.patternCount).toBe(30)
      expect(result.data.exerciseCount).toBe(60)
    }
  })

  it("accepts a valid soon chapter entry", () => {
    const result = chapterSchema.safeParse({
      slug: "electric-circuits",
      order: 2,
      status: "soon",
      titleAr: "الظواهر الكهربائية",
      subtitleAr: "ثنائي القطب RC و RL",
      streamAr: "علوم تجريبية · رياضيات · تقني رياضي",
      summaryAr: "وحدة قيد الإعداد.",
      moduleCount: 0,
      patternCount: 0,
      exerciseCount: 0,
    })

    expect(result.success).toBe(true)
  })

  it("rejects invalid status and missing Arabic fields", () => {
    const invalidStatus = chapterSchema.safeParse({
      slug: "mechanics",
      order: 1,
      status: "draft",
      titleAr: "تطور جملة ميكانيكية",
      subtitleAr: "ملخص",
      streamAr: "علوم تجريبية",
      summaryAr: "وصف",
      moduleCount: 6,
      patternCount: 30,
      exerciseCount: 60,
    })
    expect(invalidStatus.success).toBe(false)

    const emptyTitle = chapterSchema.safeParse({
      slug: "mechanics",
      order: 1,
      status: "available",
      titleAr: "",
      subtitleAr: "ملخص",
      streamAr: "علوم تجريبية",
      summaryAr: "وصف",
      moduleCount: 6,
      patternCount: 30,
      exerciseCount: 60,
    })
    expect(emptyTitle.success).toBe(false)
  })

  it("rejects unknown keys and relative readyHref without leading slash", () => {
    const extraKey = chapterSchema.safeParse({
      slug: "mechanics",
      order: 1,
      status: "available",
      titleAr: "تطور جملة ميكانيكية",
      subtitleAr: "ملخص",
      streamAr: "علوم تجريبية",
      summaryAr: "وصف",
      moduleCount: 6,
      patternCount: 30,
      exerciseCount: 60,
      extra: true,
    })
    expect(extraKey.success).toBe(false)

    const badHref = chapterSchema.safeParse({
      slug: "mechanics",
      order: 1,
      status: "available",
      titleAr: "تطور جملة ميكانيكية",
      subtitleAr: "ملخص",
      streamAr: "علوم تجريبية",
      summaryAr: "وصف",
      moduleCount: 6,
      patternCount: 30,
      exerciseCount: 60,
      readyHref: "mechanics/",
    })
    expect(badHref.success).toBe(false)
  })
})
