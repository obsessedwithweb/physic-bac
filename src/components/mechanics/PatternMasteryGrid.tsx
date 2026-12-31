import { Badge } from "@/components/ui/badge"
import { DirectionProvider } from "@/components/ui/direction"
import {
  getMasteryLevel,
  MASTERY_LABELS_AR,
  useProgress,
} from "@/stores/progress"

const TRACER_PATTERNS = [
  {
    id: "F2",
    titleAr: "إيجاد المعادلة التفاضلية للسرعة",
    summaryAr:
      "تحديد الجملة والمرجع، جرد القوى، القانون الثاني لنيوتن، الإسقاط والمطابقة.",
    href: "/mechanics/exams/E10/",
  },
  {
    id: "F9",
    titleAr: "استغلال بيان a = f(v)",
    summaryAr:
      "قراءة g والسرعة الحدية v_ℓ وحساب الميل A = -k/m ضمن مجال القراءة المقبول.",
    href: "/mechanics/exams/E10/",
  },
]

export function PatternMasteryGrid() {
  const progress = useProgress()

  return (
    <DirectionProvider direction="rtl">
      <div className="grid gap-4 sm:grid-cols-2">
        {TRACER_PATTERNS.map((item) => {
          const level = getMasteryLevel(progress, item.id)
          return (
            <article
              key={item.id}
              data-pattern-card={item.id}
              className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-card p-5"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-primary">
                    {item.id}
                  </span>
                  <Badge
                    variant={level === "mastered" ? "default" : "secondary"}
                    className="rounded-sm px-2 py-0.5 text-xs"
                  >
                    {MASTERY_LABELS_AR[level]}
                  </Badge>
                </div>
                <h3 className="text-base font-bold text-foreground">
                  {item.titleAr}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {item.summaryAr}
                </p>
              </div>
              <a
                href={item.href}
                className="inline-flex min-h-11 items-center justify-center rounded-md border border-primary bg-indigo-50 px-4 text-sm font-medium text-primary hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-200 dark:hover:bg-indigo-900"
              >
                افتح تمرين E10
              </a>
            </article>
          )
        })}
      </div>
    </DirectionProvider>
  )
}
