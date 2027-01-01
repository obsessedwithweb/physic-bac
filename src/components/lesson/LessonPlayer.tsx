import {
  CheckCircle2Icon,
  SlidersHorizontalIcon,
  SparklesIcon,
  TargetIcon,
} from "lucide-react"
import { useCallback, useEffect, useMemo, useState } from "react"

import { Mascot } from "@/components/brand/Mascot"
import { OrbitLabScene } from "@/components/labs/OrbitLabScene"
import { PlaneLabScene } from "@/components/labs/PlaneLabScene"
import {
  AVPlotSvg,
  BuoyancySphereSvg,
  GraphWorkshopSvg,
  MassAndKExploreSvg,
  MiniCurveSvg,
  ParachutistSvg,
  VacuumCompareSvg,
  VTPlotSvg,
} from "@/components/lesson/LessonFigures"
import {
  OrbitCannonPreviewSvg,
  OrbitCentripetalSvg,
  OrbitEllipseAreasSvg,
  OrbitFramesSvg,
  OrbitGeostationarySvg,
  OrbitGravitySvg,
  OrbitKeplerPlotSvg,
  OrbitSpeedSvg,
} from "@/components/lesson/OrbitFigures"
import {
  AngledPullSvg,
  CartPendulumSvg,
  ChronoDotsSvg,
  EnergyBarsSvg,
  FlatSurfaceSvg,
  InclineSceneSvg,
  PlaneVTSvg,
  TwoSkatersSvg,
} from "@/components/lesson/PlaneFigures"
import { TeachBackCard } from "@/components/lesson/TeachBackCard"
import { RecipeCard } from "@/components/pattern/RecipeCard"
import { Formula } from "@/components/primitives/Formula"
import { FocusScreenShell } from "@/components/shell/FocusScreenShell"
import { generateE10 } from "@/engine/generate/e10"
import {
  getOrbitMission,
  type OrbitLabSnapshot,
} from "@/engine/missions/orbits"
import { getPlaneMission, type PlaneLabSnapshot } from "@/engine/missions/plane"
import { Plane } from "@/engine/physics/plane"
import { VerticalMotion } from "@/engine/physics/vertical-motion"
import { getOrbitTeach } from "@/engine/teach/orbits"
import { formatNumber, parseNumber } from "@/engine/units"
import type { ExploreGoal, LessonData, LessonScreen } from "@/lib/lessons"
import { cn } from "@/lib/utils"
import {
  markLessonCompleted,
  markMissionCompleted,
  saveLessonScreen,
  useLessonProgress,
} from "@/stores/progress"

interface LessonPlayerProps {
  lesson: LessonData
}

interface ExploreState {
  k: number
  m: number
  submersion: number
  frictionN: number
  angleDeg: number
  pullAngleDeg: number
  cartAccel: number
  posFrac: number
  altitudeKm: number
  launchSpeedKms: number
  satMassKg: number
  eccentricity: number
  vacuum: boolean
  tangent: boolean
  asymptote: boolean
  tau: boolean
  buoyancy: boolean
  busView: boolean
  splitP: boolean
  pushSkaters: boolean
  systemEarth: boolean
  showGravity: boolean
  showVelocity: boolean
  helioView: boolean
  equatorialPlane: boolean
}

const DEFAULT_EXPLORE: ExploreState = {
  k: 80,
  m: 100,
  submersion: 0.7,
  frictionN: 6,
  angleDeg: 30,
  pullAngleDeg: 30,
  cartAccel: 4,
  posFrac: 0.5,
  altitudeKm: 400,
  launchSpeedKms: 6.2,
  satMassKg: 500,
  eccentricity: 0.3,
  vacuum: false,
  tangent: true,
  asymptote: true,
  tau: true,
  buoyancy: true,
  busView: false,
  splitP: true,
  pushSkaters: false,
  systemEarth: true,
  showGravity: true,
  showVelocity: true,
  helioView: false,
  equatorialPlane: true,
}

function checkExploreGoal(
  goal: ExploreGoal | undefined,
  st: ExploreState
): boolean {
  if (!goal) return true
  const val = st[goal.key]
  if (typeof goal.target === "boolean") return val === goal.target
  if (typeof val !== "number") return false
  if (goal.op === "eq") return Math.abs(val - goal.target) < 0.05
  if (goal.op === "lte") return val <= goal.target + 1e-6
  return val >= goal.target - 1e-6
}

function applyExploreInitials(
  base: ExploreState,
  sc: LessonScreen
): ExploreState {
  if (!sc.exploreControls || sc.exploreControls.length === 0) return base
  const next = { ...base }
  for (const c of sc.exploreControls) {
    if (c.kind === "slider") {
      next[c.key] = c.initial
    } else {
      next[c.key] = c.initial
    }
  }
  return next
}

export function LessonPlayer({ lesson }: LessonPlayerProps) {
  const progress = useLessonProgress()
  const savedIdx = progress.screenBySlug[lesson.slug] ?? 0
  const initialIdx = Math.min(lesson.screens.length - 1, Math.max(0, savedIdx))
  const [index, setIndex] = useState<number>(initialIdx)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [checked, setChecked] = useState<boolean>(false)
  const [explore, setExplore] = useState<ExploreState>(() =>
    applyExploreInitials(DEFAULT_EXPLORE, lesson.screens[initialIdx])
  )
  const [missionPassed, setMissionPassed] = useState<boolean>(false)
  const [orbitProofPassed, setOrbitProofPassed] = useState<boolean>(false)
  const [teachStep, setTeachStep] = useState<1 | 2 | 3>(1)
  const [planetMassGuess, setPlanetMassGuess] = useState<string>("")

  const screen = lesson.screens[index]
  const isLast = index === lesson.screens.length - 1
  const e10 = useMemo(() => generateE10(0), [])
  const exploreDerived = useMemo(
    () => VerticalMotion.derive({ ...e10.params, m: explore.m, k: explore.k }),
    [e10.params, explore.m, explore.k]
  )
  const planeAccel = useMemo(
    () =>
      Plane.forces({
        angleDeg: explore.angleDeg,
        massKg: 2,
        g: 10,
        frictionN: explore.frictionN,
      }).a,
    [explore.angleDeg, explore.frictionN]
  )

  const missionSpec = screen.missionId
    ? getPlaneMission(screen.missionId)
    : null
  const orbitMissionSpec = screen.orbitMissionId
    ? getOrbitMission(screen.orbitMissionId)
    : null
  const teachSpec = screen.teachId ? getOrbitTeach(screen.teachId) : null

  const handleMissionSnapshot = useCallback(
    (snap: PlaneLabSnapshot) => {
      if (missionSpec && missionSpec.check(snap)) {
        setMissionPassed(true)
      }
    },
    [missionSpec]
  )

  const handleOrbitSnapshot = useCallback(
    (snap: OrbitLabSnapshot) => {
      if (orbitMissionSpec && orbitMissionSpec.check(snap)) {
        setMissionPassed(true)
        markMissionCompleted(orbitMissionSpec.id)
      }
      if (teachSpec && teachSpec.checkProof(snap)) {
        setOrbitProofPassed(true)
      }
    },
    [orbitMissionSpec, teachSpec]
  )

  useEffect(() => {
    saveLessonScreen(lesson.slug, index)
    if (screen.type === "recap") {
      markLessonCompleted(lesson.slug)
    }
  }, [index, lesson.slug, screen.type])

  const selectedChoice =
    screen.choices?.find((c) => c.id === selectedId) ?? null
  const needsAnswer =
    (screen.type === "predict" || screen.type === "check") &&
    Boolean(screen.choices?.length)
  const isCorrect = Boolean(selectedChoice?.correct)
  const goalMet = checkExploreGoal(screen.exploreGoal, explore)

  function renderFigure(sc: LessonScreen) {
    switch (sc.figure) {
      // Falling-body figures
      case "parachutist":
      case "forces":
        return (
          <ParachutistSvg
            pLen={48}
            fLen={Math.min(
              48,
              Math.max(18, Math.round((explore.k / 120) * 44))
            )}
            showF={!explore.vacuum}
          />
        )
      case "vt-plot":
        return <VTPlotSvg k={explore.k} />
      case "av-plot":
        return <AVPlotSvg k={explore.k} />
      case "buoyancy-sphere":
        return (
          <BuoyancySphereSvg
            submersion={explore.submersion}
            showBuoyancy={explore.buoyancy}
          />
        )
      case "mass-k-vt":
        return <MassAndKExploreSvg m={explore.m} k={explore.k} />
      case "graph-workshop":
        return (
          <GraphWorkshopSvg
            showTangent={explore.tangent}
            showAsymptote={explore.asymptote}
            showTau={explore.tau}
          />
        )
      case "vacuum-compare":
        return <VacuumCompareSvg vacuum={explore.vacuum} />
      case "split-vt":
        return (
          <div className="grid h-full max-h-full w-full grid-cols-12 items-center gap-2">
            <div className="col-span-5 flex h-full max-h-full min-h-0 items-center justify-center">
              <ParachutistSvg
                pLen={46}
                fLen={Math.min(
                  46,
                  Math.max(14, Math.round((explore.k / 120) * 46))
                )}
                showF={true}
              />
            </div>
            <div className="col-span-7 flex h-full max-h-full min-h-0 items-center justify-center">
              <VTPlotSvg k={explore.k} />
            </div>
          </div>
        )

      // Plane figures
      case "flat-surface":
        return <FlatSurfaceSvg frictionN={explore.frictionN} pushN={6} />
      case "incline-scene":
        return (
          <InclineSceneSvg
            angleDeg={explore.angleDeg}
            frictionN={explore.frictionN}
            splitP={explore.splitP}
          />
        )
      case "angled-pull":
        return <AngledPullSvg pullAngleDeg={explore.pullAngleDeg} />
      case "cart-pendulum":
        return (
          <CartPendulumSvg
            cartAccel={explore.cartAccel}
            busView={explore.busView}
          />
        )
      case "two-skaters":
        return <TwoSkatersSvg pushed={explore.pushSkaters} massA={explore.m} />
      case "energy-bars":
        return (
          <EnergyBarsSvg
            posFrac={explore.posFrac}
            systemEarth={explore.systemEarth}
          />
        )
      case "plane-vt":
        return <PlaneVTSvg accel={Math.max(0, planeAccel)} v0={0} />
      case "chrono-dots":
        return (
          <ChronoDotsSvg mode={explore.frictionN >= 8 ? "uniform" : "accel"} />
        )
      case "plane-lab-mission":
        return (
          <div className="h-full min-h-[260px] w-full flex-1">
            <PlaneLabScene
              initialSnapshot={missionSpec?.initial}
              resetKey={sc.id}
              onSnapshotChange={handleMissionSnapshot}
              compact
            />
          </div>
        )

      // Orbit figures (deep-space dark in both themes)
      case "orbit-cannon":
        return (
          <OrbitCannonPreviewSvg
            highlightSpeedKms={
              sc.type === "explore" ? explore.launchSpeedKms : undefined
            }
          />
        )
      case "orbit-gravity":
        return <OrbitGravitySvg altitudeKm={explore.altitudeKm} />
      case "orbit-centripetal":
        return <OrbitCentripetalSvg showGravity={explore.showGravity} />
      case "orbit-speed":
        return (
          <OrbitSpeedSvg
            altitudeKm={explore.altitudeKm}
            satMassKg={explore.satMassKg}
          />
        )
      case "orbit-kepler-plot":
        return <OrbitKeplerPlotSvg altitudeKm={explore.altitudeKm} />
      case "orbit-frames":
        return <OrbitFramesSvg helioView={explore.helioView} />
      case "orbit-geostationary":
        return <OrbitGeostationarySvg equatorialPlane={explore.equatorialPlane} />
      case "orbit-ellipse-areas":
        return <OrbitEllipseAreasSvg eccentricity={explore.eccentricity} />
      case "orbit-lab-mission":
        return (
          <div className="h-full min-h-[260px] w-full flex-1">
            <OrbitLabScene
              initialSnapshot={orbitMissionSpec?.initial}
              resetKey={sc.id}
              onSnapshotChange={handleOrbitSnapshot}
              compact
            />
          </div>
        )
      case "orbit-teach":
        return teachStep === 2 ? (
          <div className="h-full min-h-[260px] w-full flex-1">
            <OrbitLabScene
              initialSnapshot={teachSpec?.proofInitial}
              resetKey={sc.id}
              onSnapshotChange={handleOrbitSnapshot}
              compact
            />
          </div>
        ) : (
          <OrbitCannonPreviewSvg />
        )
    }
  }

  function handlePrimary() {
    if (needsAnswer && !checked) {
      if (!selectedChoice) return
      setChecked(true)
      return
    }
    if (needsAnswer && checked && !isCorrect) {
      setChecked(false)
      setSelectedId(null)
      return
    }
    if (isLast) {
      markLessonCompleted(lesson.slug)
      window.location.href = lesson.nextHref
      return
    }
    const nextIdx = Math.min(lesson.screens.length - 1, index + 1)
    const nextScreen = lesson.screens[nextIdx]
    setIndex(nextIdx)
    setSelectedId(null)
    setChecked(false)
    setMissionPassed(false)
    setOrbitProofPassed(false)
    setTeachStep(1)
    setPlanetMassGuess("")
    setExplore((prev) => applyExploreInitials(prev, nextScreen))
  }

  const ctaText =
    needsAnswer && !checked
      ? (screen.ctaLabel ?? "تحقّق")
      : needsAnswer && checked && !isCorrect
        ? "جرّب مرة أخرى"
        : isLast
          ? lesson.nextLabel
          : (screen.ctaLabel ?? "متابعة")

  const ctaDisabled = needsAnswer && !checked && !selectedChoice

  return (
    <FocusScreenShell
      variant="lesson"
      closeHref="/mechanics/"
      step={index + 1}
      totalSteps={lesson.screens.length}
      figure={renderFigure(screen)}
      action={
        <button
          type="button"
          data-testid="primary-cta"
          disabled={ctaDisabled}
          onClick={handlePrimary}
          className={cn(
            "min-h-12 w-full rounded-2xl border-b-4 px-5 text-base font-bold text-white transition-transform duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA] active:translate-y-[2px] active:border-b-2",
            ctaDisabled
              ? "cursor-not-allowed border-slate-300 bg-slate-300 text-slate-600"
              : "border-[#312E81] bg-[#4338CA]"
          )}
        >
          {ctaText}
        </button>
      }
    >
      {/* Mascot + eyebrow + question */}
      <div className="flex items-center gap-3">
        <Mascot
          variant="noqta"
          mood={checked ? (isCorrect ? "happy" : "think") : screen.mascotMood}
          size={44}
        />
        <div className="min-w-0 flex-1 rounded-2xl border border-indigo-100 bg-white px-4 py-2.5">
          <p className="text-base font-semibold text-[#4338CA]">
            {screen.eyebrow}
          </p>
          <h1
            data-testid="screen-question"
            className="text-lg leading-snug font-bold text-[#0F172A] sm:text-xl"
          >
            {screen.title}
          </h1>
        </div>
      </div>

      {screen.body && !missionSpec && !orbitMissionSpec && !teachSpec && (
        <p className="text-base leading-relaxed text-[#334155]">
          {screen.body}
        </p>
      )}

      {screen.formula && !missionSpec && !orbitMissionSpec && !teachSpec && (
        <div className="rounded-xl border border-indigo-100 bg-white px-4 py-2.5 text-center">
          <Formula tex={screen.formula} display />
        </div>
      )}

      {screen.workedSteps && screen.workedSteps.length > 0 && (
        <ol className="flex flex-col gap-2">
          {screen.workedSteps.map((st, idx) => (
            <li
              key={st.label}
              className="flex items-start gap-2.5 rounded-xl border border-indigo-100 bg-white px-3.5 py-2.5 text-base"
            >
              <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-base font-bold text-[#312E81] tabular-nums">
                {idx + 1}
              </span>
              <div className="flex flex-1 flex-col gap-1">
                <span>{st.label}</span>
                {st.tex && <Formula tex={st.tex} />}
              </div>
            </li>
          ))}
        </ol>
      )}

      {/* Embedded lab mission status on recap screen */}
      {missionSpec && (
        <div
          data-testid="lesson-mission-status"
          className={cn(
            "flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-base font-bold",
            missionPassed
              ? "border-emerald-300 bg-emerald-50 text-emerald-950"
              : "border-amber-300 bg-amber-50 text-amber-950"
          )}
        >
          {missionPassed ? (
            <>
              <CheckCircle2Icon
                className="size-5 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <span>{missionSpec.whyQuestion}</span>
            </>
          ) : (
            <>
              <TargetIcon
                className="size-5 shrink-0 text-amber-700"
                aria-hidden="true"
              />
              <span>مهمة المختبر: {missionSpec.goal}</span>
            </>
          )}
        </div>
      )}

      {/* Embedded Orbit lab mission status */}
      {orbitMissionSpec && (
        <div
          data-testid="lesson-mission-status"
          className={cn(
            "flex flex-col gap-2 rounded-xl border px-3.5 py-2.5 text-base font-bold",
            missionPassed
              ? "border-emerald-300 bg-emerald-50 text-emerald-950"
              : "border-amber-300 bg-amber-50 text-amber-950"
          )}
        >
          <div className="flex items-center gap-2">
            {missionPassed ? (
              <>
                <CheckCircle2Icon
                  className="size-5 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <span>{orbitMissionSpec.whyQuestion}</span>
              </>
            ) : (
              <>
                <TargetIcon
                  className="size-5 shrink-0 text-amber-700"
                  aria-hidden="true"
                />
                <span>مهمة المختبر: {orbitMissionSpec.goal}</span>
              </>
            )}
          </div>
          {orbitMissionSpec.id === "weigh-unknown-planet" && !missionPassed && (
            <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
              <label htmlFor="lesson-planet-mass">كتلة الكوكب (kg):</label>
              <input
                id="lesson-planet-mass"
                type="text"
                dir="ltr"
                placeholder="مثال: 1.5e24"
                value={planetMassGuess}
                onChange={(e) => setPlanetMassGuess(e.target.value)}
                className="w-32 rounded-lg border border-amber-400 bg-white px-2 py-1 text-[#0F172A]"
              />
              <button
                type="button"
                onClick={() => {
                  const val = parseNumber(planetMassGuess)
                  if (
                    val !== null &&
                    orbitMissionSpec.check({
                      ...orbitMissionSpec.initial,
                      planetMassGuessKg: val,
                    })
                  ) {
                    setMissionPassed(true)
                    markMissionCompleted(orbitMissionSpec.id)
                  }
                }}
                className="rounded-lg bg-[#4338CA] px-3 py-1 text-white"
              >
                تحقّق
              </button>
            </div>
          )}
        </div>
      )}

      {/* Embedded «علّمه» teach-back card */}
      {teachSpec && (
        <TeachBackCard
          spec={teachSpec}
          proofPassed={orbitProofPassed}
          onStepChange={setTeachStep}
        />
      )}

      {screen.type === "recap" && !missionSpec && !orbitMissionSpec && (
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-base font-bold text-emerald-900">
            <SparklesIcon
              className="size-5 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <span>أكملت هذا الدرس بنجاح</span>
          </div>
          {screen.recipeSteps && screen.recipeSteps.length > 0 && (
            <RecipeCard titleAr={lesson.title} steps={screen.recipeSteps} />
          )}
        </div>
      )}

      {/* Explore goal banner */}
      {screen.type === "explore" && screen.exploreGoal && (
        <div
          data-testid="explore-goal-banner"
          className={cn(
            "flex items-center gap-2 rounded-xl border px-3.5 py-2 text-base font-bold",
            goalMet
              ? "border-emerald-300 bg-emerald-50 text-emerald-950"
              : "border-indigo-200 bg-indigo-50 text-[#312E81]"
          )}
        >
          {goalMet ? (
            <CheckCircle2Icon
              className="size-5 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
          ) : (
            <TargetIcon
              className="size-5 shrink-0 text-[#4338CA]"
              aria-hidden="true"
            />
          )}
          <span>
            {goalMet ? screen.exploreGoal.doneLabel : screen.exploreGoal.label}
          </span>
        </div>
      )}

      {/* Multi-control explore */}
      {screen.type === "explore" &&
        screen.exploreControls &&
        screen.exploreControls.length > 0 && (
          <div
            data-testid="screen-choices"
            className="flex flex-col gap-2.5 rounded-2xl border border-indigo-100 bg-white p-3.5"
          >
            {screen.exploreControls.map((ctrl) =>
              ctrl.kind === "slider" ? (
                <div key={ctrl.key} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2 text-base">
                    <label
                      htmlFor={`explore-${ctrl.key}`}
                      className="inline-flex items-center gap-2 font-bold text-[#0F172A]"
                    >
                      <SlidersHorizontalIcon
                        className="size-4"
                        aria-hidden="true"
                      />
                      <span>{ctrl.label}</span>
                      {ctrl.symbol && <Formula tex={ctrl.symbol} />}
                    </label>
                    <span
                      dir="ltr"
                      className="font-bold text-[#4338CA] tabular-nums"
                    >
                      {ctrl.key === "submersion" || ctrl.key === "posFrac"
                        ? `${Math.round(explore[ctrl.key] * 100)}%`
                        : `${formatNumber(explore[ctrl.key])} ${ctrl.unit}`}
                    </span>
                  </div>
                  <input
                    id={`explore-${ctrl.key}`}
                    type="range"
                    min={ctrl.min}
                    max={ctrl.max}
                    step={ctrl.step}
                    value={explore[ctrl.key]}
                    onChange={(e) => {
                      const val = Number(e.target.value)
                      setExplore((prev) => ({ ...prev, [ctrl.key]: val }))
                    }}
                    className="h-9 w-full accent-[#4338CA]"
                  />
                </div>
              ) : null
            )}
            {screen.exploreControls.some((c) => c.kind === "toggle") && (
              <div className="flex flex-wrap gap-2">
                {screen.exploreControls
                  .filter((c) => c.kind === "toggle")
                  .map((ctrl) => {
                    const active = explore[ctrl.key]
                    return (
                      <button
                        key={ctrl.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setExplore((prev) => ({
                            ...prev,
                            [ctrl.key]: !prev[ctrl.key],
                          }))
                        }
                        className={cn(
                          "min-h-11 flex-1 rounded-xl border-2 px-3 text-base font-bold transition-transform duration-100 active:scale-[0.98]",
                          active
                            ? "border-[#4338CA] bg-indigo-50 text-[#312E81]"
                            : "border-slate-200 bg-white text-[#475569]"
                        )}
                      >
                        {active ? ctrl.labelOn : ctrl.labelOff}
                      </button>
                    )
                  })}
              </div>
            )}
            {screen.figure === "mass-k-vt" && (
              <p className="rounded-lg bg-slate-100 px-3 py-2 text-base leading-relaxed text-[#0F172A]">
                السرعة الحدية:{" "}
                <Formula
                  tex={`v_{\\ell} = ${formatNumber(exploreDerived.v_lim.value)}\\,\\mathrm{m/s}`}
                />
              </p>
            )}
          </div>
        )}

      {/* Legacy single explore slider (vertical-fall Lessons 1 & 3) */}
      {screen.type === "explore" &&
        !screen.exploreControls?.length &&
        screen.exploreParam && (
          <div
            data-testid="screen-choices"
            className="flex flex-col gap-2 rounded-2xl border border-indigo-100 bg-white p-3.5"
          >
            <div className="flex items-center justify-between gap-2 text-base">
              <label
                htmlFor="lesson-explore-slider"
                className="inline-flex items-center gap-2 font-bold text-[#0F172A]"
              >
                <SlidersHorizontalIcon className="size-4" aria-hidden="true" />
                <span>{screen.exploreParam.label}</span>
                <Formula tex={screen.exploreParam.symbol} />
              </label>
              <span dir="ltr" className="font-bold text-[#4338CA] tabular-nums">
                {formatNumber(explore.k)} {screen.exploreParam.unit}
              </span>
            </div>
            <input
              id="lesson-explore-slider"
              type="range"
              min={screen.exploreParam.min}
              max={screen.exploreParam.max}
              step={screen.exploreParam.step}
              value={explore.k}
              onChange={(e) =>
                setExplore((prev) => ({ ...prev, k: Number(e.target.value) }))
              }
              className="h-10 w-full accent-[#4338CA]"
            />
            <p className="rounded-lg bg-slate-100 px-3 py-2 text-base leading-relaxed text-[#0F172A]">
              السرعة الحدية:{" "}
              <Formula
                tex={`v_{\\ell} = ${formatNumber(exploreDerived.v_lim.value)}\\,\\mathrm{m/s}`}
              />
            </p>
          </div>
        )}

      {/* Choices */}
      {needsAnswer && screen.choices && (
        <div
          data-testid="screen-choices"
          role="radiogroup"
          aria-label={screen.title}
          className={cn(
            screen.choices.some((c) => c.curve)
              ? "grid grid-cols-3 gap-2"
              : "flex flex-col gap-2"
          )}
        >
          {screen.choices.map((opt) => {
            const active = selectedId === opt.id
            const showGood = checked && active && opt.correct
            const showBad = checked && active && !opt.correct
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={checked && isCorrect}
                onClick={() => {
                  if (checked) setChecked(false)
                  setSelectedId(opt.id)
                }}
                className={cn(
                  "flex min-h-12 items-center gap-2 p-2.5 text-base font-bold transition-transform duration-100 active:scale-[0.98]",
                  opt.curve
                    ? "flex-col justify-center text-center"
                    : "justify-between text-start",
                  showGood
                    ? "rounded-2xl border-2 border-emerald-600 bg-emerald-50 text-emerald-950"
                    : showBad
                      ? "rounded-2xl border-2 border-amber-600 bg-amber-50 text-amber-950"
                      : active
                        ? "rounded-2xl border-2 border-[#4338CA] bg-indigo-50 text-[#0F172A]"
                        : "rounded-2xl border-2 border-slate-200 bg-white text-[#0F172A]"
                )}
              >
                {opt.curve && (
                  <MiniCurveSvg kind={opt.curve} selected={active} />
                )}
                <span className="leading-snug">{opt.label}</span>
                {!opt.curve && showGood && (
                  <CheckCircle2Icon
                    className="size-5 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                )}
              </button>
            )
          })}
        </div>
      )}

      {checked && selectedChoice && (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "rounded-2xl border px-4 py-2.5 text-base leading-relaxed",
            selectedChoice.correct
              ? "border-emerald-200 bg-emerald-50 text-emerald-950"
              : "border-amber-200 bg-amber-50 text-amber-950"
          )}
        >
          {selectedChoice.feedback}
        </div>
      )}
    </FocusScreenShell>
  )
}
