import {
  AlertCircleIcon,
  CheckCircle2Icon,
  CompassIcon,
  Globe2Icon,
} from "lucide-react"
import { useCallback, useState } from "react"

import { OrbitLabScene } from "@/components/labs/OrbitLabScene"
import { OrbitKeplerExperiment } from "@/components/labs/orbits/OrbitKeplerExperiment"
import { DirectionProvider } from "@/components/ui/direction"
import {
  ORBIT_MISSIONS,
  type OrbitLabSnapshot,
  type OrbitMissionId,
} from "@/engine/missions/orbits"
import { parseNumber } from "@/engine/units"
import { cn } from "@/lib/utils"
import { markMissionCompleted, useLessonProgress } from "@/stores/progress"

interface OrbitLabWorkbenchProps {
  initialMissionId?: OrbitMissionId
}

type WorkbenchMode = "free" | OrbitMissionId

const FREE_EXPLORE_INITIAL: OrbitLabSnapshot = {
  bodyId: "earth",
  altitudeKm: 400,
  launchSpeedKms: 7.67,
  satMassKg: 500,
  latitudeDeg: 0,
  inclinationDeg: 0,
  launchDirectionDeg: 0,
  prograde: true,
  launched: false,
}

export function OrbitLabWorkbench({
  initialMissionId,
}: OrbitLabWorkbenchProps) {
  const lessonProgress = useLessonProgress()
  const persistedDone = lessonProgress.completedMissions

  const [mode, setMode] = useState<WorkbenchMode>(
    initialMissionId ?? ORBIT_MISSIONS[0].id
  )
  const [snapshot, setSnapshot] = useState<OrbitLabSnapshot>(
    mode === "free"
      ? FREE_EXPLORE_INITIAL
      : (ORBIT_MISSIONS.find((m) => m.id === mode)?.initial ??
          ORBIT_MISSIONS[0].initial)
  )
  const [massGuessInput, setMassGuessInput] = useState("")
  const [checkMsg, setCheckMsg] = useState<string | null>(null)
  const [justPassedId, setJustPassedId] = useState<string | null>(null)

  const activeMission =
    mode === "free" ? null : ORBIT_MISSIONS.find((m) => m.id === mode) ?? null
  const isPersistedDone =
    activeMission !== null && persistedDone.includes(activeMission.id)
  const isPassedNow =
    activeMission !== null &&
    (isPersistedDone || justPassedId === activeMission.id)

  const handleSnapshot = useCallback((snap: OrbitLabSnapshot) => {
    setSnapshot((prev) => ({
      ...snap,
      planetMassGuessKg: prev.planetMassGuessKg,
    }))
    setCheckMsg(null)
  }, [])

  function selectMode(next: WorkbenchMode) {
    setMode(next)
    setCheckMsg(null)
    setJustPassedId(null)
    setMassGuessInput("")
    if (next === "free") {
      setSnapshot(FREE_EXPLORE_INITIAL)
    } else {
      const m = ORBIT_MISSIONS.find((item) => item.id === next)
      if (m) setSnapshot(m.initial)
    }
  }

  function handleVerify() {
    if (!activeMission) return
    const candidate: OrbitLabSnapshot =
      activeMission.id === "weigh-unknown-planet"
        ? {
            ...snapshot,
            planetMassGuessKg: parseNumber(massGuessInput) ?? undefined,
          }
        : snapshot

    if (activeMission.check(candidate)) {
      setJustPassedId(activeMission.id)
      markMissionCompleted(activeMission.id)
      setCheckMsg(null)
    } else {
      setCheckMsg(activeMission.diagnose(candidate))
    }
  }

  return (
    <DirectionProvider direction="rtl">
      <div className="grid h-dvh w-full grid-rows-[auto_minmax(0,1fr)] overflow-hidden bg-[#0B1220] text-base text-slate-100">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/95 px-3 py-1.5 sm:px-4">
          <div className="flex items-center gap-2">
            <Globe2Icon className="size-5 text-sky-400" aria-hidden="true" />
            <h1 className="text-base font-bold text-white sm:text-lg">عالمي</h1>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="أوضاع المختبر">
              <button
                type="button"
                role="tab"
                data-testid="mode-free-btn"
                aria-selected={mode === "free"}
                onClick={() => selectMode("free")}
                className={cn(
                  "inline-flex min-h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-bold sm:min-h-9 sm:text-sm",
                  mode === "free"
                    ? "bg-sky-500 text-slate-950"
                    : "bg-slate-800 text-slate-200"
                )}
              >
                <CompassIcon className="size-3.5" aria-hidden="true" />
                <span>استكشاف حر</span>
              </button>

              {ORBIT_MISSIONS.map((m, idx) => {
                const completed = persistedDone.includes(m.id)
                const active = mode === m.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    data-testid={`mission-tab-${idx + 1}`}
                    aria-label={`المهمة ${idx + 1}: ${m.title}`}
                    aria-selected={active}
                    onClick={() => selectMode(m.id)}
                    className={cn(
                      "min-h-8 rounded-lg px-2.5 text-xs font-bold sm:min-h-9 sm:px-3 sm:text-sm",
                      active
                        ? "bg-sky-500 text-slate-950"
                        : completed
                          ? "border border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                          : "bg-slate-800 text-slate-300"
                    )}
                  >
                    {idx + 1}
                    {completed ? " ✓" : ""}
                  </button>
                )
              })}
            </div>

            <a
              href="/mechanics/"
              className="ms-1 inline-flex min-h-8 items-center rounded-lg border border-slate-700 bg-slate-900 px-2.5 text-xs font-semibold text-slate-100 sm:min-h-9 sm:px-3 sm:text-sm"
            >
              المسار
            </a>
          </div>
        </header>

        <main className="mx-auto flex h-full min-h-0 w-full max-w-[1320px] flex-col gap-2 overflow-hidden p-2 sm:p-3">
          {activeMission && (
            <section className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/95 px-3 py-1.5">
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="text-sm font-bold text-white sm:text-base">
                  {activeMission.title}
                </p>
                <p className="text-xs text-slate-300 sm:text-sm">
                  {activeMission.goal}
                </p>

                {isPassedNow && (
                  <p
                    data-testid="mission-passed"
                    aria-live="polite"
                    className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-emerald-300 sm:text-sm"
                  >
                    <CheckCircle2Icon
                      className="size-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{activeMission.whyQuestion}</span>
                  </p>
                )}
                {!isPassedNow && checkMsg && (
                  <p
                    data-testid="mission-not-yet"
                    aria-live="polite"
                    className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-amber-300 sm:text-sm"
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
                  "min-h-9 shrink-0 rounded-xl border px-3 text-xs font-bold sm:min-h-10 sm:text-sm",
                  isPassedNow
                    ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                    : "border-sky-400 bg-sky-500 text-slate-950"
                )}
              >
                {isPassedNow ? "أُنجزت" : "تحقّق من المهمة"}
              </button>
            </section>
          )}

          <div className="min-h-0 flex-1">
            {activeMission?.id === "weigh-unknown-planet" ? (
              <OrbitKeplerExperiment
                massInput={massGuessInput}
                onMassInputChange={setMassGuessInput}
                onSubmitGuess={handleVerify}
                isDone={isPassedNow}
              />
            ) : (
              <OrbitLabScene
                initialSnapshot={
                  activeMission ? activeMission.initial : FREE_EXPLORE_INITIAL
                }
                resetKey={mode}
                onSnapshotChange={handleSnapshot}
                requireGuess={
                  mode === "free" || activeMission?.id === "circular-800km"
                }
                allowBodySwitch={mode === "free"}
                defaultFrameMode={
                  activeMission?.id === "geo-algiers" ? "earth-fixed" : "inertial"
                }
              />
            )}
          </div>
        </main>
      </div>
    </DirectionProvider>
  )
}
