import { AlertCircleIcon, CheckCircle2Icon, Globe2Icon } from "lucide-react"
import { useCallback, useState } from "react"

import { OrbitLabScene } from "@/components/labs/OrbitLabScene"
import { DirectionProvider } from "@/components/ui/direction"
import {
  ORBIT_MISSIONS,
  type OrbitLabSnapshot,
  type OrbitMissionId,
} from "@/engine/missions/orbits"
import { parseNumber } from "@/engine/units"
import { cn } from "@/lib/utils"
import { markMissionCompleted } from "@/stores/progress"

interface OrbitLabWorkbenchProps {
  initialMissionId?: OrbitMissionId
}

export function OrbitLabWorkbench({
  initialMissionId,
}: OrbitLabWorkbenchProps) {
  const startIdx = initialMissionId
    ? Math.max(
        0,
        ORBIT_MISSIONS.findIndex((m) => m.id === initialMissionId)
      )
    : 0
  const [missionIdx, setMissionIdx] = useState(startIdx)
  const [doneIds, setDoneIds] = useState<string[]>([])
  const [snapshot, setSnapshot] = useState<OrbitLabSnapshot>(
    ORBIT_MISSIONS[startIdx].initial
  )
  const [massGuessInput, setMassGuessInput] = useState("")
  const [checkMsg, setCheckMsg] = useState<string | null>(null)

  const mission = ORBIT_MISSIONS[missionIdx]
  const isDone = doneIds.includes(mission.id)

  const handleSnapshot = useCallback((snap: OrbitLabSnapshot) => {
    setSnapshot((prev) => ({
      ...snap,
      planetMassGuessKg: prev.planetMassGuessKg,
    }))
    setCheckMsg(null)
  }, [])

  function handleVerify() {
    const candidate: OrbitLabSnapshot =
      mission.id === "weigh-unknown-planet"
        ? {
            ...snapshot,
            planetMassGuessKg: parseNumber(massGuessInput) ?? undefined,
          }
        : snapshot

    if (mission.check(candidate)) {
      setDoneIds((prev) =>
        prev.includes(mission.id) ? prev : [...prev, mission.id]
      )
      markMissionCompleted(mission.id)
      setCheckMsg(null)
    } else {
      setCheckMsg(
        "لم يتحقق هدف المهمة بعد. عدّل الارتفاع أو السرعة أو اضغط «إطلاق» ثم أعد التحقّق."
      )
    }
  }

  return (
    <DirectionProvider direction="rtl">
      <div className="grid h-dvh w-full grid-rows-[auto_minmax(0,1fr)] overflow-hidden bg-[#0B1220] text-base text-slate-100">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/95 px-3 py-2 sm:px-4">
          <div className="flex items-center gap-2">
            <Globe2Icon className="size-5 text-sky-400" aria-hidden="true" />
            <h1 className="text-base font-bold text-white sm:text-lg">عالمي</h1>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {ORBIT_MISSIONS.map((m, idx) => {
              const completed = doneIds.includes(m.id)
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={idx === missionIdx}
                  onClick={() => {
                    setMissionIdx(idx)
                    setSnapshot(m.initial)
                    setMassGuessInput("")
                    setCheckMsg(null)
                  }}
                  className={cn(
                    "min-h-9 rounded-lg px-2.5 text-sm font-bold sm:px-3 sm:text-base",
                    idx === missionIdx
                      ? "bg-sky-500 text-slate-950"
                      : completed
                        ? "bg-emerald-500/20 text-emerald-200"
                        : "bg-slate-800 text-slate-300"
                  )}
                >
                  {idx + 1}
                </button>
              )
            })}
            <a
              href="/mechanics/"
              className="ms-1.5 inline-flex min-h-9 items-center rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm font-semibold text-slate-100 sm:text-base"
            >
              المسار
            </a>
          </div>
        </header>

        <main className="mx-auto flex h-full min-h-0 w-full max-w-[1100px] flex-col gap-2 overflow-hidden p-2.5 sm:p-4">
          <section className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/95 px-3 py-2">
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="text-base font-bold text-white">{mission.title}</p>
              <p className="text-sm text-slate-300 sm:text-base">
                {mission.goal}
              </p>

              {mission.id === "weigh-unknown-planet" && (
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm">
                  <label
                    htmlFor="unknown-mass-input"
                    className="font-semibold text-slate-200"
                  >
                    كتلة الكوكب (kg):
                  </label>
                  <input
                    id="unknown-mass-input"
                    type="text"
                    dir="ltr"
                    placeholder="3.2e24"
                    value={massGuessInput}
                    onChange={(e) => setMassGuessInput(e.target.value)}
                    className="w-36 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-slate-100"
                  />
                </div>
              )}

              {isDone && (
                <p
                  data-testid="mission-passed"
                  className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-emerald-300 sm:text-base"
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
                  className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-amber-300 sm:text-base"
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
                  ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                  : "border-sky-400 bg-sky-500 text-slate-950"
              )}
            >
              {isDone ? "أُنجزت" : "تحقّق من المهمة"}
            </button>
          </section>

          <div className="min-h-0 flex-1">
            <OrbitLabScene
              initialSnapshot={mission.initial}
              resetKey={mission.id}
              onSnapshotChange={handleSnapshot}
              requireGuess={mission.id === "circular-800km"}
            />
          </div>
        </main>
      </div>
    </DirectionProvider>
  )
}
