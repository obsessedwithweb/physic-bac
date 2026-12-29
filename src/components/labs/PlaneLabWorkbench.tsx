import { CheckCircle2Icon, TargetIcon } from "lucide-react"
import { useState } from "react"

import { PlaneLabScene } from "@/components/design/PlaneLabScene"
import { DirectionProvider } from "@/components/ui/direction"
import { cn } from "@/lib/utils"

interface LabMission {
  id: string
  title: string
  goal: string
  whyQuestion: string
}

const MISSIONS: LabMission[] = [
  {
    id: "m1",
    title: "أوقف الصندوق عند البداية",
    goal: "اختر مادة السطح والزاوية بحيث يبقى الصندوق ساكناً تماماً.",
    whyQuestion: "لماذا لم ينزلق؟ لأن قوة الاحتكاك الساكن ساوت مركبة الثقل على المحور.",
  },
  {
    id: "m2",
    title: "اجعله ينزل بسرعة متزايدة باعتدال",
    goal: "اضبط الزاوية على 30° مع سطح الخشب ثم أطلق الصندوق.",
    whyQuestion: "لأن مركبة الثقل أكبر من قوة الاحتكاك الحركي، فتكون محصلة القوى موجبة نحو الأسفل.",
  },
  {
    id: "m3",
    title: "اختبر الجليد دون احتكاك",
    goal: "اختر الجليد (0 N) وأطلق الصندوق لمراقبة تسارع g sin α.",
    whyQuestion: "في غياب الاحتكاك لا يعتمد التسارع على الكتلة.",
  },
  {
    id: "m4",
    title: "حلّل شعاع الثقل أثناء الانزلاق",
    goal: "فعّل زر «تحليل P» على سطح الخشب عند الزاوية 35° وراقب Px و Py.",
    whyQuestion: "المركبة Px = m g sin α هي التي تحرّك الصندوق نحو الأسفل.",
  },
  {
    id: "m5",
    title: "قارن الخشب مع المطاط عند نفس الزاوية",
    goal: "اضبط α = 30° وجرّب الخشب ثم المطاط لمقارنة التسارع.",
    whyQuestion: "كلما زادت قوة الاحتكاك نقصت محصلة القوى وقلّ التسارع.",
  },
  {
    id: "m6",
    title: "قدّر التسارع من صور الستروب",
    goal: "أطلق الصندوق على الجليد وراقب تباعد الصور المتتالية كل 0,25 s.",
    whyQuestion: "تزايد المسافات بين الصور المتتالية يدلّ على حركة متسارعة بانتظام.",
  },
]

export function PlaneLabWorkbench() {
  const [missionIdx, setMissionIdx] = useState(0)
  const [doneIds, setDoneIds] = useState<string[]>([])
  const mission = MISSIONS[missionIdx]
  const isDone = doneIds.includes(mission.id)

  function toggleDone() {
    setDoneIds((prev) =>
      prev.includes(mission.id) ? prev : [...prev, mission.id]
    )
  }

  return (
    <DirectionProvider direction="rtl">
      <div className="grid h-dvh w-full grid-rows-[auto_minmax(0,1fr)] overflow-hidden bg-[#F4F7FC] text-base text-[#0F172A]">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100 bg-white px-4 py-2.5">
          <div className="flex items-center gap-2">
            <TargetIcon className="size-5 text-[#4338CA]" aria-hidden="true" />
            <h1 className="text-lg font-bold text-[#0F172A]">مختبر المستوي</h1>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {MISSIONS.map((m, idx) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={idx === missionIdx}
                onClick={() => setMissionIdx(idx)}
                className={cn(
                  "min-h-9 rounded-lg px-3 text-base font-bold",
                  idx === missionIdx
                    ? "bg-[#4338CA] text-white"
                    : "bg-slate-100 text-[#334155]"
                )}
              >
                مهمة {idx + 1}
              </button>
            ))}
            <a
              href="/mechanics/"
              className="ms-2 inline-flex min-h-9 items-center rounded-lg border border-slate-300 bg-white px-3 text-base font-semibold text-[#0F172A]"
            >
              المسار
            </a>
          </div>
        </header>

        <main className="mx-auto flex h-full min-h-0 w-full max-w-[1100px] flex-col gap-2.5 overflow-hidden p-3 sm:p-4">
          <section className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-100 bg-white px-3.5 py-2.5">
            <div className="flex flex-col">
              <p className="text-base font-bold text-[#0F172A]">{mission.title}</p>
              <p className="text-base text-[#475569]">{mission.goal}</p>
              {isDone && (
                <p className="mt-1 flex items-center gap-1.5 text-base font-semibold text-emerald-800">
                  <CheckCircle2Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span>{mission.whyQuestion}</span>
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={toggleDone}
              className="min-h-10 shrink-0 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 text-base font-bold text-emerald-900"
            >
              {isDone ? "أُنجزت" : "تحقّقت من المهمة"}
            </button>
          </section>

          <div className="min-h-0 flex-1">
            <PlaneLabScene />
          </div>
        </main>
      </div>
    </DirectionProvider>
  )
}
