import { z } from "zod"

export const chapterStatusSchema = z.enum(["available", "soon"])

export const chapterSchema = z
  .object({
    slug: z
      .string()
      .min(1)
      .regex(/^[a-z0-9-]+$/),
    order: z.number().int().positive(),
    status: chapterStatusSchema,
    titleAr: z.string().min(1),
    subtitleAr: z.string().min(1),
    streamAr: z.string().min(1),
    summaryAr: z.string().min(1),
    moduleCount: z.number().int().nonnegative(),
    patternCount: z.number().int().nonnegative(),
    exerciseCount: z.number().int().nonnegative(),
    badgeAr: z.string().min(1).optional(),
    readyHref: z
      .string()
      .regex(/^\//)
      .optional(),
  })
  .strict()

export type ChapterStatus = z.infer<typeof chapterStatusSchema>
export type ChapterData = z.infer<typeof chapterSchema>
