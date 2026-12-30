import { AlertCircleIcon, CheckCircle2Icon, TargetIcon } from "lucide-react"
import { useCallback, useState } from "react"

import { PlaneLabScene } from "@/components/labs/PlaneLabScene"
import { DirectionProvider } from "@/components/ui/direction"
import {
  PLANE_MISSIONS,
  type PlaneLabSnapshot,
  type PlaneMissionId,
} from "@/engine/missions/plane"
import { cn } from "@/lib/utils"

interface PlaneLabWorkbenchProps {
  initialMissionId?: PlaneMissionId
}

export function PlaneLabWorkbench({
  initialMissionId,
}: PlaneLabWorkbenchProps) {
  const startIdx = initialMissionId
    ? Math.max(
        0,
        PLANE_MISSIONS.findIndex((m) => m.id === initialMissionId)
      )
    : 0
  const [missionIdx, setMissionIdx] = useState(startIdx)
  const [doneIds, setDoneIds] = useState<string[]>([])
  const [snapshot, setSnapshot] = useState<PlaneLabSnapshot>(
    PLANE_MISSIONS[startIdx].initial
  )
  const [checkMsg, setCheckMsg] = useState<string | null>(null)

  const mission = PLANE_MISSIONS[missionIdx]
  const isDone = doneIds.includes(mission.id)

  const handleSnapshot = useCallback((snap: PlaneLabSnapshot) => {
    setSnapshot(snap)
    setCheckMsg(null)
  }, [])

  function handleVerify() {
    if (mission.check(snapshot)) {
      setDoneIds((prev) =>
        prev.includes(mission.id) ? prev : [...prev, mission.id]
      )
      setCheckMsg(null)
    } else {
      setCheckMsg(
        "لم يتحقق هدف المهمة بعد. عدّل السطح أو الزاوية أو اضغط «إطلاق» ثم أعد التحقّق."
      )
    }
  }

  return (
    <DirectionProvider direction="rtl">
      <div className="grid h-dvh w-full grid-rows-[auto_minmax(0,1fr)] overflow-hidden bg-[#F4F7FC] text-base text-[#0F172A]">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100 bg-white px-3 py-2 sm:px-4">
          <div className="flex items-center gap-2">
            <TargetIcon className="size-5 text-[#4338CA]" aria-hidden="true" />
            <h1 className="text-base font-bold text-[#0F172A] sm:text-lg">
              مختبر المستوي
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {PLANE_MISSIONS.map((m, idx) => {
              const completed = doneIds.includes(m.id)
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={idx === missionIdx}
                  onClick={() => {
                    setMissionIdx(idx)
                    setSnapshot(m.initial)
                    setCheckMsg(null)
                  }}
                  className={cn(
                    "min-h-9 rounded-lg px-2.5 text-sm font-bold sm:px-3 sm:text-base",
                    idx === missionIdx
                      ? "bg-[#4338CA] text-white"
                      : completed
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-slate-100 text-[#334155]"
                  )}
                >
                  {idx + 1}
                </button>
              )
            })}
            <a
              href="/mechanics/"
              className="ms-1.5 inline-flex min-h-9 items-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-[#0F172A] sm:text-base"
            >
              المسار
            </a>
          </div>
        </header>

        <main className="mx-auto flex h-full min-h-0 w-full max-w-[1100px] flex-col gap-2 overflow-hidden p-2.5 sm:p-4">
          <section className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-100 bg-white px-3 py-2">
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="text-base font-bold text-[#0F172A]">
                {mission.title}
              </p>
              <p className="text-sm text-[#475569] sm:text-base">
                {mission.goal}
              </p>
              {isDone && (
                <p
                  data-testid="mission-passed"
                  className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-emerald-800 sm:text-base"
                >
                  <CheckCircle2Icon
                    className="size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{mission.whyQuestion}</span>
                </p>
              )}
              {!isDone && checkMsg && (
                <p
                  data-testid="mission-not-yet"
                  className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-amber-800 sm:text-base"
                >
                  <AlertCircleIcon
                    className="size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{checkMsg}</span>
                </p>
              )}
            </div>
            <button
              type="button"
              data-testid="verify-mission-btn"
              onClick={handleVerify}
              className={cn(
                "min-h-10 shrink-0 rounded-xl border px-3.5 text-sm font-bold sm:text-base",
                isDone
                  ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                  : "border-[#312E81] bg-[#4338CA] text-white"
              )}
            >
              {isDone ? "أُنجزت" : "تحقّق من المهمة"}
            </button>
          </section>

          <div className="min-h-0 flex-1">
            <PlaneLabScene
              initialSnapshot={mission.initial}
              resetKey={mission.id}
              onSnapshotChange={handleSnapshot}
              compact
            />
          </div>
        </main>
      </div>
    </DirectionProvider>
  )
}
