import {
  HandIcon,
  Maximize2Icon,
  MinusIcon,
  PlusIcon,
  RotateCcwIcon,
} from "lucide-react"
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react"

import { OrbitBodyVisual } from "@/components/labs/orbits/OrbitBodyVisual"
import {
  buildViewportTransform,
  worldToScreen,
} from "@/components/labs/orbits/OrbitCamera"
import { OrbitComparisonPanel } from "@/components/labs/orbits/OrbitComparisonPanel"
import { OrbitGroundTrack } from "@/components/labs/orbits/OrbitGroundTrack"
import { OrbitLaunchControls } from "@/components/labs/orbits/OrbitLaunchControls"
import { OrbitLayerControls } from "@/components/labs/orbits/OrbitLayerControls"
import {
  buildPhysicsFingerprint,
  DEFAULT_LAYER_VISIBILITY,
  OUTCOME_META,
  SAVED_RUN_PALETTE,
  type OrbitFrameMode,
  type OrbitLayerVisibility,
  type OrbitSavedRun,
} from "@/components/labs/orbits/orbit-lab-types"
import { OrbitPredictionPanel } from "@/components/labs/orbits/OrbitPredictionPanel"
import { OrbitTelemetry } from "@/components/labs/orbits/OrbitTelemetry"
import { OrbitTimeline } from "@/components/labs/orbits/OrbitTimeline"
import { useOrbitCamera } from "@/components/labs/orbits/useOrbitCamera"
import type { OrbitLabSnapshot } from "@/engine/missions/orbits"
import { earthRotationAngleRad } from "@/engine/physics/ground-track"
import {
  BODIES,
  CircularOrbit,
  computeDiagnostics,
  describeOrbitOutcomeAr,
  getBodyLaunchBounds,
  getSpeedSliderRange,
  launchStateFromPolar,
  solveOrbitFromState,
  type BodyId,
  type OrbitOutcome,
  type OrbitState,
} from "@/engine/physics/orbits"
import { formatPlainNumber } from "@/engine/units"
import { cn } from "@/lib/utils"

const VIEW_W = 520
const VIEW_H = 340
const BASE_Y_OFFSET = 6
const VIEWPORT_SIZE = { width: VIEW_W, height: VIEW_H }

type MobileTab = "controls" | "telemetry" | "layers" | "compare"

export interface OrbitLabSceneProps {
  initialSnapshot?: Partial<OrbitLabSnapshot>
  resetKey?: string | number
  onSnapshotChange?: (snap: OrbitLabSnapshot) => void
  /** Compact mode inside lesson player / teach-back card */
  compact?: boolean
  /** Optional externally driven launch speed (for lesson explore slider) */
  controlledSpeedKms?: number
  /** Optional externally driven altitude (for lesson explore slider) */
  controlledAltitudeKm?: number
  /** Show commit-guess selector before first launch */
  requireGuess?: boolean
  /** Allow switching central bodies in free lab */
  allowBodySwitch?: boolean
  /** Preferred starting reference frame */
  defaultFrameMode?: OrbitFrameMode
}

export function OrbitLabScene(props: OrbitLabSceneProps) {
  return <OrbitLabSceneInner key={props.resetKey ?? "default"} {...props} />
}

function drawArrowSvg(
  x1: number,
  y1: number,
  dx: number,
  dy: number,
  color: string,
  label: string,
  strokeWidth = 2.6,
  dashed = false
) {
  const len = Math.hypot(dx, dy)
  if (len < 6) return null
  const ux = dx / len
  const uy = dy / len
  const x2 = x1 + dx
  const y2 = y1 + dy
  const px = -uy
  const py = ux
  const tip = `${(x2 + ux * 5.5).toFixed(1)},${(y2 + uy * 5.5).toFixed(1)}`
  const b1 = `${(x2 - ux * 2.5 + px * 3.8).toFixed(1)},${(y2 - uy * 2.5 + py * 3.8).toFixed(1)}`
  const b2 = `${(x2 - ux * 2.5 - px * 3.8).toFixed(1)},${(y2 - uy * 2.5 - py * 3.8).toFixed(1)}`
  const lx = x2 + ux * 12 + px * 6
  const ly = y2 + uy * 12 + py * 6

  return (
    <g>
      <line
        x1={x1.toFixed(1)}
        y1={y1.toFixed(1)}
        x2={x2.toFixed(1)}
        y2={y2.toFixed(1)}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={dashed ? "4 3" : undefined}
        strokeLinecap="round"
      />
      <polygon points={`${tip} ${b1} ${b2}`} fill={color} />
      {label && (
        <text
          x={lx.toFixed(1)}
          y={(ly + 3.5).toFixed(1)}
          fill={color}
          stroke="#060B18"
          strokeWidth="3"
          style={{ paintOrder: "stroke" }}
          fontSize="10.5"
          fontWeight="700"
          textAnchor="middle"
        >
          {label}
        </text>
      )}
    </g>
  )
}

function OrbitLabSceneInner({
  initialSnapshot,
  onSnapshotChange,
  compact = false,
  controlledSpeedKms,
  controlledAltitudeKm,
  requireGuess = false,
  allowBodySwitch = true,
  defaultFrameMode = "inertial",
}: OrbitLabSceneProps) {
  // ---------------- Domain A: Physics Configuration ----------------
  const [bodyId, setBodyId] = useState<BodyId>(initialSnapshot?.bodyId ?? "earth")
  const [altitudeKm, setAltitudeKm] = useState<number>(
    initialSnapshot?.altitudeKm ?? 400
  )
  const [launchSpeedKms, setLaunchSpeedKms] = useState<number>(
    initialSnapshot?.launchSpeedKms ?? 7.67
  )
  const [directionDeg, setDirectionDeg] = useState<number>(
    initialSnapshot?.launchDirectionDeg ?? 0
  )
  const [satMassKg, setSatMassKg] = useState<number>(
    initialSnapshot?.satMassKg ?? 500
  )
  const [inclinationDeg, setInclinationDeg] = useState<number>(
    initialSnapshot?.inclinationDeg ?? initialSnapshot?.latitudeDeg ?? 0
  )
  const [prograde, setPrograde] = useState<boolean>(
    initialSnapshot?.prograde ?? true
  )

  const activeAltKm = controlledAltitudeKm ?? altitudeKm
  const activeSpeedKms = controlledSpeedKms ?? launchSpeedKms
  const body = BODIES[bodyId]
  const speedRange = useMemo(
    () => getSpeedSliderRange(bodyId, activeAltKm),
    [bodyId, activeAltKm]
  )

  // Single physics source of truth
  const sim = useMemo(() => {
    const initial = launchStateFromPolar({
      centralBodyId: bodyId,
      altitudeM: activeAltKm * 1000,
      speedMps: activeSpeedKms * 1000,
      directionDeg,
      prograde,
      satelliteMassKg: satMassKg,
    })
    return solveOrbitFromState(initial)
  }, [bodyId, activeAltKm, activeSpeedKms, directionDeg, prograde, satMassKg])

  const physicsFingerprint = useMemo(
    () =>
      buildPhysicsFingerprint({
        bodyId,
        altitudeKm: activeAltKm,
        launchSpeedKms: activeSpeedKms,
        directionDeg,
        prograde,
        inclinationDeg,
      }),
    [bodyId, activeAltKm, activeSpeedKms, directionDeg, prograde, inclinationDeg]
  )

  // ---------------- Domain B: Playback & Timeline ----------------
  const [running, setRunning] = useState<boolean>(false)
  const [launched, setLaunched] = useState<boolean>(
    initialSnapshot?.launched ?? false
  )
  const [speedMult, setSpeedMult] = useState<number>(1)
  const [simTimeS, setSimTimeS] = useState<number>(0)
  const [reducedMotion, setReducedMotion] = useState<boolean>(false)

  // Prediction state attached to exact physics fingerprint
  const [guessState, setGuessState] = useState<{
    outcome: OrbitOutcome
    fingerprint: string
  } | null>(null)
  const activeGuess =
    guessState && guessState.fingerprint === physicsFingerprint
      ? guessState.outcome
      : null
  const isGuessStale =
    guessState !== null && guessState.fingerprint !== physicsFingerprint

  // Visual overlays, reference frame, saved comparisons
  const [frameMode, setFrameMode] = useState<OrbitFrameMode>(defaultFrameMode)
  const [layers, setLayers] = useState<OrbitLayerVisibility>(
    DEFAULT_LAYER_VISIBILITY
  )
  const [savedRuns, setSavedRuns] = useState<OrbitSavedRun[]>([])
  const [mobileTab, setMobileTab] = useState<MobileTab>("controls")
  const [bodyNotice, setBodyNotice] = useState<string | null>(null)
  const [isDesktop, setIsDesktop] = useState<boolean>(false)

  useEffect(() => {
    if (typeof window === "undefined") return
    const mq = window.matchMedia("(min-width: 1024px)")
    setIsDesktop(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  const stepSizeS = useMemo(() => {
    const dur = Number.isFinite(sim.durationS) && sim.durationS > 0 ? sim.durationS : 3600
    return Math.max(5, Math.round(dur / 120))
  }, [sim.durationS])

  // Base visual scale (fits full trajectory honestly; body clamped visually with disclaimer)
  const baseWorldRadiusM = useMemo(() => {
    const maxExtent = Math.max(
      Math.abs(sim.bounds.minX),
      Math.abs(sim.bounds.maxX),
      Math.abs(sim.bounds.minY),
      Math.abs(sim.bounds.maxY),
      body.radiusM * 2.2
    )
    const r0 = body.radiusM + activeAltKm * 1000
    // Cap initial auto-fit for extreme hyperbolas while allowing manual zoom/fit
    return Math.min(Math.max(body.radiusM * 2.2, maxExtent * 1.12), Math.max(r0 * 6, body.radiusM * 12))
  }, [sim.bounds, body.radiusM, activeAltKm])

  const basePxPerM = (Math.min(VIEW_W, VIEW_H) * 0.43) / baseWorldRadiusM

  // ---------------- Domain C: Camera (Strictly Visual) ----------------
  const containerRef = useRef<HTMLDivElement | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const simTimeRef = useRef<number>(0)
  const lastTelemetrySyncRef = useRef<number>(0)
  const inViewRef = useRef<boolean>(true)
  const docVisibleRef = useRef<boolean>(true)
  const starsRef = useRef<Array<{ x: number; y: number; r: number; a: number }>>([])
  const draggingVectorRef = useRef<boolean>(false)

  const cam = useOrbitCamera({
    svgRef,
    viewport: VIEWPORT_SIZE,
    basePxPerM,
    baseCenterYOffset: BASE_Y_OFFSET,
  })

  const transform = useMemo(
    () =>
      buildViewportTransform(
        basePxPerM,
        cam.camera,
        VIEWPORT_SIZE,
        BASE_Y_OFFSET
      ),
    [basePxPerM, cam.camera]
  )

  const trueBodyPx = body.radiusM * transform.basePxPerM * transform.zoom
  const bodyPxClamped = trueBodyPx < 14
  const bodyPx = Math.max(14, trueBodyPx)
  const showNotToScale = !body.isScaleAccurate || bodyPxClamped

  // Current deterministic state & diagnostics from the engine
  const currentState: OrbitState = useMemo(() => {
    const t = Math.max(0, Math.min(sim.durationS, simTimeS))
    return sim.stateAt(t)
  }, [sim, simTimeS])

  const diagnostics = useMemo(
    () =>
      computeDiagnostics(
        currentState,
        body,
        satMassKg,
        sim.elements.eccentricity
      ),
    [currentState, body, satMassKg, sim.elements.eccentricity]
  )

  const earthRotRad = useMemo(
    () => earthRotationAngleRad(simTimeS, body.rotationPeriodS),
    [simTimeS, body.rotationPeriodS]
  )

  // Notify parent workbench for mission/teach-back checks (physics data ONLY, never camera!)
  useEffect(() => {
    onSnapshotChange?.({
      bodyId,
      altitudeKm: activeAltKm,
      launchSpeedKms: activeSpeedKms,
      satMassKg,
      latitudeDeg: inclinationDeg,
      inclinationDeg,
      launchDirectionDeg: directionDeg,
      prograde,
      launched,
    })
  }, [
    bodyId,
    activeAltKm,
    activeSpeedKms,
    satMassKg,
    inclinationDeg,
    directionDeg,
    prograde,
    launched,
    onSnapshotChange,
  ])

  // Deterministic quiet starfield generated once (screen-fixed)
  useEffect(() => {
    const stars: Array<{ x: number; y: number; r: number; a: number }> = []
    let seed = 42
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296
      return seed / 4294967296
    }
    for (let i = 0; i < 64; i++) {
      stars.push({
        x: rand() * VIEW_W,
        y: rand() * VIEW_H,
        r: 0.55 + rand() * 1.1,
        a: 0.2 + rand() * 0.5,
      })
    }
    starsRef.current = stars
  }, [])

  // Reduced motion preference
  useEffect(() => {
    if (typeof window === "undefined") return
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReducedMotion(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  // Offscreen & hidden-tab pausing
  useEffect(() => {
    const el = containerRef.current
    if (el && typeof IntersectionObserver !== "undefined") {
      const io = new IntersectionObserver(
        (entries) => {
          inViewRef.current = entries[0]?.isIntersecting ?? true
        },
        { threshold: 0.05 }
      )
      io.observe(el)
      return () => io.disconnect()
    }
  }, [])

  useEffect(() => {
    const onVis = () => {
      docVisibleRef.current = document.visibilityState === "visible"
      if (!docVisibleRef.current) {
        setRunning(false)
      }
    }
    document.addEventListener("visibilitychange", onVis)
    return () => document.removeEventListener("visibilitychange", onVis)
  }, [])

  // Deterministic Canvas paint: screen-fixed stars + world-space trail up to simTimeS
  const paintCanvas = useCallback(
    (tS: number) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext("2d")
      if (!ctx) return
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const cw = VIEW_W * dpr
      const ch = VIEW_H * dpr
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw
        canvas.height = ch
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, VIEW_W, VIEW_H)

      // 1. Quiet screen-fixed starfield
      for (const s of starsRef.current) {
        ctx.fillStyle = `rgba(226, 232, 240, ${s.a.toFixed(2)})`
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fill()
      }

      // 2. Historical trail reconstructed deterministically for [0, tS]
      const clampedT = Math.max(0, Math.min(sim.durationS, tS))
      if (clampedT > 0 && layers.historyTrail) {
        const samples = sim.sample(0, clampedT, 120)
        ctx.strokeStyle = "rgba(56, 189, 248, 0.8)"
        ctx.lineWidth = 2.1
        ctx.beginPath()
        for (let i = 0; i < samples.length; i++) {
          const sp = worldToScreen(samples[i], transform)
          if (i === 0) ctx.moveTo(sp.x, sp.y)
          else ctx.lineTo(sp.x, sp.y)
        }
        ctx.stroke()
      }

      // 3. Equal-time strobe markers up to current time
      if (clampedT > 0 && layers.equalTimeMarkers) {
        const dotCount = 16
        const dtDot = Math.max(60, sim.durationS / dotCount)
        ctx.fillStyle = "#FDE047"
        for (let td = dtDot; td <= clampedT + 1e-3; td += dtDot) {
          const st = sim.stateAt(Math.min(td, sim.durationS))
          const sp = worldToScreen(st, transform)
          ctx.beginPath()
          ctx.arc(sp.x, sp.y, 2.6, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    },
    [sim, transform, layers.historyTrail, layers.equalTimeMarkers]
  )

  useEffect(() => {
    simTimeRef.current = simTimeS
    paintCanvas(simTimeS)
  }, [simTimeS, paintCanvas])

  // Single RAF playback loop (wall-clock speedMult only; never alters physics!)
  useEffect(() => {
    if (!running) return
    let rafId = 0
    let lastTs = performance.now()
    // Scale playback rate so one typical orbit completes comfortably in ~16s at 1×
    const baseRate =
      sim.elements.periodS !== null && sim.elements.periodS > 0
        ? sim.elements.periodS / 16
        : Math.max(120, sim.durationS / 12)

    const tick = (now: number) => {
      if (!inViewRef.current || !docVisibleRef.current) {
        lastTs = now
        rafId = requestAnimationFrame(tick)
        return
      }
      const realDt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000))
      lastTs = now
      let nextT = simTimeRef.current + realDt * baseRate * speedMult

      if (sim.termination === "period-complete" && sim.durationS > 0) {
        if (nextT >= sim.durationS) nextT = nextT % sim.durationS
      } else if (nextT >= sim.durationS) {
        nextT = sim.durationS
        simTimeRef.current = nextT
        setSimTimeS(nextT)
        setRunning(false)
        return
      }

      simTimeRef.current = nextT
      paintCanvas(nextT)

      // Throttle React state updates (~18 Hz) for smooth mobile perf
      if (now - lastTelemetrySyncRef.current >= 55) {
        lastTelemetrySyncRef.current = now
        setSimTimeS(nextT)
      }
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [running, speedMult, sim.durationS, sim.elements.periodS, sim.termination, paintCanvas])

  // Reset helper for physics parameter edits
  const resetRunState = useCallback(() => {
    setRunning(false)
    setLaunched(false)
    simTimeRef.current = 0
    setSimTimeS(0)
  }, [])

  const handleBodyChange = useCallback(
    (nextId: BodyId) => {
      const nextBounds = getBodyLaunchBounds(nextId)
      setBodyId(nextId)
      setAltitudeKm(nextBounds.defaultAltKm)
      setLaunchSpeedKms(nextBounds.defaultSpeedKms)
      setDirectionDeg(0)
      setInclinationDeg(0)
      setPrograde(true)
      if (nextId !== "earth") setFrameMode("inertial")
      setGuessState(null)
      resetRunState()
      cam.resetCamera()
      setBodyNotice(`تم التبديل إلى ${BODIES[nextId].nameAr} وإعادة ضبط المدار.`)
      window.setTimeout(() => setBodyNotice(null), 3200)
    },
    [resetRunState, cam]
  )

  const handleAltitudeChange = useCallback(
    (km: number) => {
      setAltitudeKm(km)
      resetRunState()
    },
    [resetRunState]
  )

  const handleSpeedChange = useCallback(
    (kms: number) => {
      setLaunchSpeedKms(kms)
      resetRunState()
    },
    [resetRunState]
  )

  const handleDirectionChange = useCallback(
    (deg: number) => {
      setDirectionDeg(Math.max(-45, Math.min(45, deg)))
      resetRunState()
    },
    [resetRunState]
  )

  const handleMassChange = useCallback((kg: number) => {
    // Mass changes F_g only; ideal trajectory & acceleration stay identical!
    setSatMassKg(Math.max(100, Math.min(5000, kg)))
  }, [])

  const handleProgradeChange = useCallback(
    (next: boolean) => {
      setPrograde(next)
      resetRunState()
    },
    [resetRunState]
  )

  const handleInclinationChange = useCallback(
    (deg: number) => {
      setInclinationDeg(Math.max(0, Math.min(90, deg)))
      setRunning(false)
      simTimeRef.current = 0
      setSimTimeS(0)
    },
    []
  )

  const handleTogglePlay = useCallback(() => {
    if (running) {
      setRunning(false)
      return
    }
    if (!launched) {
      simTimeRef.current = 0
      setSimTimeS(0)
    } else if (simTimeRef.current >= sim.durationS && sim.termination !== "period-complete") {
      simTimeRef.current = 0
      setSimTimeS(0)
    }
    setLaunched(true)
    setRunning(true)
  }, [running, launched, sim.durationS, sim.termination])

  const handleReset = useCallback(() => {
    resetRunState()
    paintCanvas(0)
  }, [resetRunState, paintCanvas])

  const handleSeekStart = useCallback(() => {
    setRunning(false)
  }, [])

  const handleSeek = useCallback(
    (tS: number) => {
      const clamped = Math.max(0, Math.min(sim.durationS, tS))
      setLaunched(true)
      simTimeRef.current = clamped
      setSimTimeS(clamped)
    },
    [sim.durationS]
  )

  const handleStep = useCallback(
    (deltaS: number) => {
      setRunning(false)
      setLaunched(true)
      const next = Math.max(0, Math.min(sim.durationS, simTimeRef.current + deltaS))
      simTimeRef.current = next
      setSimTimeS(next)
    },
    [sim.durationS]
  )

  // Launch vector pointer drag (separated explicitly from camera pan/pinch)
  const updateLaunchVectorFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const svg = svgRef.current
      if (!svg) return
      const pt = cam.clientToSvg(clientX, clientY)
      const satOrigin = worldToScreen(
        { x: sim.initial.xM, y: sim.initial.yM },
        transform
      )
      const dx = pt.x - satOrigin.x
      const dy = pt.y - satOrigin.y
      const dist = Math.max(20, Math.min(130, Math.hypot(dx, dy)))
      const newSpeed =
        speedRange.minKms +
        ((dist - 20) / 110) * (speedRange.maxKms - speedRange.minKms)
      setLaunchSpeedKms(Number(newSpeed.toFixed(2)))

      if (!compact) {
        // Determine radial angle β relative to tangent (+x prograde / -x retrograde)
        const dirSign = prograde ? 1 : -1
        const forwardDx = dx * dirSign
        const betaRad = Math.atan2(-dy, Math.max(12, forwardDx))
        const betaDeg = Math.max(
          -45,
          Math.min(45, Math.round((betaRad * 180) / Math.PI))
        )
        setDirectionDeg(betaDeg)
      }
      resetRunState()
    },
    [cam, sim.initial.xM, sim.initial.yM, transform, speedRange, compact, prograde, resetRunState]
  )

  const onHandlePointerDown = (e: ReactPointerEvent<SVGCircleElement>) => {
    if (controlledSpeedKms !== undefined) return
    e.stopPropagation()
    draggingVectorRef.current = true
    cam.beginLaunchVectorDrag()
    e.currentTarget.setPointerCapture(e.pointerId)
    updateLaunchVectorFromPointer(e.clientX, e.clientY)
  }

  const onHandlePointerMove = (e: ReactPointerEvent<SVGCircleElement>) => {
    if (!draggingVectorRef.current) return
    e.stopPropagation()
    updateLaunchVectorFromPointer(e.clientX, e.clientY)
  }

  const onHandlePointerUp = (e: ReactPointerEvent<SVGCircleElement>) => {
    if (!draggingVectorRef.current) return
    e.stopPropagation()
    draggingVectorRef.current = false
    cam.endLaunchVectorDrag()
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  // Keyboard shortcuts when viewport itself has focus (never hijacks form controls!)
  const handleViewportKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const tag = (e.target as HTMLElement)?.tagName
    if (
      tag === "INPUT" ||
      tag === "TEXTAREA" ||
      tag === "SELECT" ||
      tag === "BUTTON"
    ) {
      return
    }
    if (e.key === " ") {
      e.preventDefault()
      handleTogglePlay()
    } else if (e.key === "r" || e.key === "R") {
      e.preventDefault()
      handleReset()
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault()
      cam.zoomBy(1.25)
    } else if (e.key === "-") {
      e.preventDefault()
      cam.zoomBy(1 / 1.25)
    } else if (e.key === "Home") {
      e.preventDefault()
      cam.resetCamera()
    } else if (cam.panToolEnabled) {
      const step = e.shiftKey ? 40 : 16
      if (e.key === "ArrowLeft") cam.nudgePan(step, 0)
      else if (e.key === "ArrowRight") cam.nudgePan(-step, 0)
      else if (e.key === "ArrowUp") cam.nudgePan(0, step)
      else if (e.key === "ArrowDown") cam.nudgePan(0, -step)
    }
  }

  const toggleLayer = useCallback((key: keyof OrbitLayerVisibility) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }))
  }, [])

  const handleSaveRun = useCallback(() => {
    setSavedRuns((prev) => {
      if (prev.length >= 5) return prev
      const palette = SAVED_RUN_PALETTE[prev.length % SAVED_RUN_PALETTE.length]
      return [
        ...prev,
        {
          id: `run-${Date.now()}-${prev.length}`,
          label: `تجربة ${prev.length + 1}`,
          color: palette.color,
          dash: palette.dash,
          config: {
            bodyId,
            altitudeKm: activeAltKm,
            launchSpeedKms: activeSpeedKms,
            satMassKg,
            latitudeDeg: inclinationDeg,
            inclinationDeg,
            launchDirectionDeg: directionDeg,
            prograde,
            launched: true,
          },
          createdAt: Date.now(),
          visible: true,
        },
      ]
    })
  }, [bodyId, activeAltKm, activeSpeedKms, satMassKg, inclinationDeg, directionDeg, prograde])

  // Precomputed SVG geometry using ONE viewport transform
  const previewPath = useMemo(() => {
    if (!layers.orbitPath) return ""
    const pts = sim.sample(0, sim.durationS, 110)
    return pts
      .map((p, i) => {
        const s = worldToScreen(p, transform)
        return `${i === 0 ? "M" : "L"}${s.x.toFixed(1)},${s.y.toFixed(1)}`
      })
      .join(" ")
  }, [sim, transform, layers.orbitPath])

  const savedPaths = useMemo(() => {
    return savedRuns
      .filter((r) => r.visible)
      .map((run) => {
        const rSim = solveOrbitFromState(
          launchStateFromPolar({
            centralBodyId: run.config.bodyId,
            altitudeM: run.config.altitudeKm * 1000,
            speedMps: run.config.launchSpeedKms * 1000,
            directionDeg: run.config.launchDirectionDeg ?? 0,
            prograde: run.config.prograde,
            satelliteMassKg: run.config.satMassKg,
          })
        )
        const d = rSim
          .sample(0, rSim.durationS, 80)
          .map((p, i) => {
            const s = worldToScreen(p, transform)
            return `${i === 0 ? "M" : "L"}${s.x.toFixed(1)},${s.y.toFixed(1)}`
          })
          .join(" ")
        return { id: run.id, color: run.color, dash: run.dash, d }
      })
  }, [savedRuns, transform])

  // Equal-time swept area sectors (Kepler 2nd law)
  const sweptSectors = useMemo(() => {
    if (
      !layers.sweptAreas ||
      sim.classification !== "elliptic" ||
      !sim.elements.periodS
    ) {
      return null
    }
    const dt = sim.elements.periodS / 14
    const center = worldToScreen({ x: 0, y: 0 }, transform)
    const buildSector = (tStart: number) => {
      const pts = sim.sample(tStart, tStart + dt, 18)
      const poly = pts
        .map((p) => {
          const s = worldToScreen(p, transform)
          return `L${s.x.toFixed(1)},${s.y.toFixed(1)}`
        })
        .join(" ")
      return `M${center.x.toFixed(1)},${center.y.toFixed(1)} ${poly} Z`
    }
    const periEvent = sim.events.find((e) => e.type === "periapsis")
    const apoEvent = sim.events.find((e) => e.type === "apoapsis")
    return {
      periPath: buildSector(periEvent?.timeS ?? 0),
      apoPath: buildSector(apoEvent?.timeS ?? sim.elements.periodS / 2),
      dt,
    }
  }, [layers.sweptAreas, sim, transform])

  const bodyScreen = worldToScreen({ x: 0, y: 0 }, transform)
  const satScreen = worldToScreen(currentState, transform)
  const refCirclePx =
    (body.radiusM + activeAltKm * 1000) * transform.basePxPerM * transform.zoom

  // Launch handle geometry
  const launchArrowLenPx = Math.max(
    20,
    Math.min(
      130,
      20 +
        ((activeSpeedKms - speedRange.minKms) /
          Math.max(0.1, speedRange.maxKms - speedRange.minKms)) *
          110
    )
  )
  const launchDirSign = prograde ? 1 : -1
  const betaRad = (directionDeg * Math.PI) / 180
  const handleDx = launchDirSign * launchArrowLenPx * Math.cos(betaRad)
  const handleDy = -launchArrowLenPx * Math.sin(betaRad)

  // Live vector display lengths (direction-accurate, labeled clearly!)
  const g0Body = CircularOrbit.gravityAccel(body.massKg, body.radiusM)
  const gRatioLive = diagnostics.gravitationalAccelerationMps2 / g0Body
  const accLenPx = Math.max(18, Math.min(58, 46 * Math.min(1.2, gRatioLive)))
  const forceScaleRef = CircularOrbit.gravityForce(body.massKg, 2000, body.radiusM)
  const forceLenPx = Math.max(
    14,
    Math.min(68, (diagnostics.gravitationalForceN / Math.max(1, forceScaleRef)) * 58)
  )
  const velLenPx = Math.max(
    22,
    Math.min(64, (diagnostics.speedMps / Math.max(1, speedRange.vEscKms * 1000)) * 58)
  )

  const invR = 1 / Math.max(1, currentState.r)
  const inwardUx = -currentState.x * invR
  const inwardUy = currentState.y * invR // flipped for SVG Y-down
  const invV = 1 / Math.max(1, currentState.v)
  const velUx = currentState.vx * invV
  const velUy = -currentState.vy * invV // flipped for SVG Y-down

  // Radial & tangential velocity components (screen space)
  const urScreenX = currentState.x * invR
  const urScreenY = -currentState.y * invR
  const utScreenX = currentState.y * invR
  const utScreenY = currentState.x * invR
  const vCompScale = velLenPx / Math.max(1, diagnostics.speedMps)

  const periEvent = sim.events.find((e) => e.type === "periapsis")
  const apoEvent = sim.events.find((e) => e.type === "apoapsis")
  const impactEvent = sim.events.find((e) => e.type === "impact")

  const outcomeInfo = OUTCOME_META[sim.outcome]
  const launchBlockedByGuess = requireGuess && !launched && activeGuess === null
  const explanationAr = useMemo(() => describeOrbitOutcomeAr(sim), [sim])

  const scaleBadge = !body.isScaleAccurate
    ? "ليس بالمقياس · الأيقونة مكبّرة"
    : bodyPxClamped
      ? "رسم تخطيطي · الأيقونة مكبّرة"
      : "الأيقونة مكبّرة"

  const isGroundTrackView = frameMode === "earth-fixed" && bodyId === "earth" && !compact
  const showApsisMarkers =
    layers.apsisMarkers &&
    sim.classification === "elliptic" &&
    !sim.elements.isNearCircular &&
    sim.elements.eccentricity >= 0.03

  const viewportBlock = (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleViewportKeyDown}
      data-testid="orbit-viewport-container"
      className={cn(
        "relative flex flex-1 items-center justify-center overflow-hidden rounded-2xl border border-slate-700/80 bg-[#060B18] focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none",
        compact ? "min-h-0" : "min-h-[165px] sm:min-h-[210px]"
      )}
      style={{ containerType: "size" }}
    >
      {isGroundTrackView ? (
        <div className="h-full w-full p-1">
          <OrbitGroundTrack
            sim={sim}
            body={body}
            simTimeS={simTimeS}
            inclinationDeg={inclinationDeg}
            prograde={prograde}
          />
        </div>
      ) : (
        <div
          className="relative"
          style={{
            width: `min(100cqw, calc(100cqh * ${VIEW_W} / ${VIEW_H}))`,
            aspectRatio: `${VIEW_W} / ${VIEW_H}`,
          }}
        >
          <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          />

          <svg
            ref={svgRef}
            data-testid="orbit-stage-svg"
            className={cn(
              "stage absolute inset-0 h-full w-full touch-none select-none",
              cam.panToolEnabled ? "cursor-grab active:cursor-grabbing" : ""
            )}
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            role="group"
            aria-label={`محاكاة مدار القمر الصناعي حول ${body.nameAr}`}
            onWheel={cam.handleWheel}
            onPointerDown={cam.handleViewportPointerDown}
            onPointerMove={cam.handleViewportPointerMove}
            onPointerUp={cam.handleViewportPointerUp}
            onPointerCancel={cam.handleViewportPointerCancel}
          >
            {/* Saved comparison ghost trajectories */}
            {savedPaths.map((sp) => (
              <path
                key={sp.id}
                d={sp.d}
                fill="none"
                stroke={sp.color}
                strokeWidth="1.6"
                strokeDasharray={sp.dash}
                opacity="0.58"
              />
            ))}

            {/* Reference circular orbit at initial radius */}
            {layers.referenceCircle && (
              <circle
                cx={bodyScreen.x}
                cy={bodyScreen.y}
                r={refCirclePx}
                fill="none"
                stroke="#A78BFA"
                strokeWidth="1.2"
                strokeDasharray="4 4"
                opacity="0.5"
              />
            )}

            {/* Equal-time swept sectors */}
            {sweptSectors && (
              <g>
                <path d={sweptSectors.periPath} fill="#34D399" opacity="0.24" />
                <path d={sweptSectors.apoPath} fill="#FBBF24" opacity="0.24" />
              </g>
            )}

            {/* Preview trajectory */}
            {previewPath && (
              <path
                d={previewPath}
                fill="none"
                stroke="#38BDF8"
                strokeWidth="1.6"
                strokeDasharray={launched ? "3 5" : "5 4"}
                opacity={launched ? "0.28" : "0.52"}
              />
            )}

            {/* Equatorial reference line */}
            <line
              x1={bodyScreen.x - bodyPx * 1.5}
              y1={bodyScreen.y}
              x2={bodyScreen.x + bodyPx * 1.5}
              y2={bodyScreen.y}
              stroke="#334155"
              strokeWidth="1"
              strokeDasharray="3 4"
              opacity="0.6"
            />

            {/* Position vector r */}
            {layers.positionVector &&
              drawArrowSvg(
                bodyScreen.x,
                bodyScreen.y,
                satScreen.x - bodyScreen.x,
                satScreen.y - bodyScreen.y,
                "#CBD5E1",
                "r",
                1.6,
                true
              )}

            {/* Central celestial body (rotates with simulation time when applicable) */}
            <OrbitBodyVisual
              bodyId={bodyId}
              cx={bodyScreen.x}
              cy={bodyScreen.y}
              r={bodyPx}
              rotationRad={body.rotationPeriodS > 0 ? earthRotRad : 0}
              idSuffix={compact ? "cmp" : "lab"}
              showAlgeria={bodyId === "earth"}
            />

            {/* Periapsis / Apoapsis / Impact markers (only on genuine ellipses) */}
            {showApsisMarkers &&
              periEvent &&
              (() => {
                const p = worldToScreen(periEvent.state, transform)
                return (
                  <g>
                    <circle cx={p.x} cy={p.y} r="4" fill="#34D399" stroke="#060B18" strokeWidth="1" />
                    <text x={p.x} y={p.y - 8} direction="rtl" fill="#6EE7B7" fontSize="9.5" fontWeight="700" textAnchor="middle">
                      حضيض
                    </text>
                  </g>
                )
              })()}
            {showApsisMarkers &&
              apoEvent &&
              (() => {
                const p = worldToScreen(apoEvent.state, transform)
                return (
                  <g>
                    <circle cx={p.x} cy={p.y} r="4" fill="#FBBF24" stroke="#060B18" strokeWidth="1" />
                    <text x={p.x} y={p.y + 13} direction="rtl" fill="#FDE68A" fontSize="9.5" fontWeight="700" textAnchor="middle">
                      أوج
                    </text>
                  </g>
                )
              })()}
            {impactEvent &&
              (() => {
                const p = worldToScreen(impactEvent.state, transform)
                return (
                  <g>
                    <circle cx={p.x} cy={p.y} r="5" fill="#FB7185" stroke="#FFF" strokeWidth="1.2" />
                    <text x={p.x + 8} y={p.y + 3} direction="rtl" fill="#FDA4AF" fontSize="9.5" fontWeight="700" textAnchor="end">
                      اصطدام
                    </text>
                  </g>
                )
              })()}

            {/* Gravity acceleration vector g / a_n */}
            {layers.gravityAccelerationVector &&
              drawArrowSvg(
                satScreen.x,
                satScreen.y,
                inwardUx * accLenPx,
                inwardUy * accLenPx,
                "#FB7185",
                sim.classification === "circular" ? "a_n" : "g",
                2.6
              )}

            {/* Gravity force vector F_g (scales visibly with satellite mass!) */}
            {layers.gravityForceVector &&
              drawArrowSvg(
                satScreen.x + 5,
                satScreen.y,
                inwardUx * forceLenPx,
                inwardUy * forceLenPx,
                "#FBBF24",
                "F_g",
                2.8
              )}

            {/* Velocity component vectors v_r and v_t */}
            {layers.componentVectors && (
              <g>
                {drawArrowSvg(
                  satScreen.x,
                  satScreen.y,
                  urScreenX * diagnostics.radialSpeedMps * vCompScale,
                  urScreenY * diagnostics.radialSpeedMps * vCompScale,
                  "#2DD4BF",
                  "v_r",
                  2,
                  true
                )}
                {drawArrowSvg(
                  satScreen.x,
                  satScreen.y,
                  utScreenX * diagnostics.tangentialSpeedMps * vCompScale,
                  utScreenY * diagnostics.tangentialSpeedMps * vCompScale,
                  "#38BDF8",
                  "v_t",
                  2,
                  true
                )}
              </g>
            )}

            {/* Velocity vector (live after launch) */}
            {launched &&
              layers.velocityVector &&
              drawArrowSvg(
                satScreen.x,
                satScreen.y,
                velUx * velLenPx,
                velUy * velLenPx,
                "#34D399",
                "v",
                2.6
              )}

            {/* Slingshot pre-launch velocity handle */}
            {!launched && (
              <g>
                {directionDeg !== 0 && (
                  <line
                    x1={satScreen.x}
                    y1={satScreen.y}
                    x2={satScreen.x + launchDirSign * launchArrowLenPx * Math.cos(betaRad)}
                    y2={satScreen.y}
                    stroke="#64748B"
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                  />
                )}
                <line
                  x1={satScreen.x}
                  y1={satScreen.y}
                  x2={satScreen.x + handleDx}
                  y2={satScreen.y + handleDy}
                  stroke="#38BDF8"
                  strokeWidth="3"
                />
                <circle
                  cx={satScreen.x + handleDx}
                  cy={satScreen.y + handleDy}
                  r="14"
                  fill="rgba(56, 189, 248, 0.22)"
                  stroke="#7DD3FC"
                  strokeWidth="2"
                  data-testid="launch-vector-handle"
                  className={
                    controlledSpeedKms === undefined ? "cursor-grab active:cursor-grabbing" : ""
                  }
                  tabIndex={controlledSpeedKms === undefined ? 0 : -1}
                  role="slider"
                  aria-label="اسحب لتغيير السرعة الابتدائية واتجاهها"
                  aria-valuemin={speedRange.minKms}
                  aria-valuemax={speedRange.maxKms}
                  aria-valuenow={activeSpeedKms}
                  onPointerDown={onHandlePointerDown}
                  onPointerMove={onHandlePointerMove}
                  onPointerUp={onHandlePointerUp}
                  onPointerCancel={onHandlePointerUp}
                  onKeyDown={(e) => {
                    if (controlledSpeedKms !== undefined) return
                    const step = e.shiftKey ? 0.5 : 0.1
                    if (e.key === "ArrowRight") {
                      e.preventDefault()
                      handleSpeedChange(
                        Math.min(
                          speedRange.maxKms,
                          Number((activeSpeedKms + step).toFixed(2))
                        )
                      )
                    } else if (e.key === "ArrowLeft") {
                      e.preventDefault()
                      handleSpeedChange(
                        Math.max(
                          speedRange.minKms,
                          Number((activeSpeedKms - step).toFixed(2))
                        )
                      )
                    } else if (!compact && e.key === "ArrowUp") {
                      e.preventDefault()
                      handleDirectionChange(directionDeg + 2)
                    } else if (!compact && e.key === "ArrowDown") {
                      e.preventDefault()
                      handleDirectionChange(directionDeg - 2)
                    }
                  }}
                />
                <text
                  x={satScreen.x + handleDx * 0.55}
                  y={satScreen.y + handleDy * 0.55 - 14}
                  fill="#7DD3FC"
                  stroke="#060B18"
                  strokeWidth="3"
                  style={{ paintOrder: "stroke" }}
                  fontSize="11"
                  fontWeight="700"
                  textAnchor="middle"
                >
                  v₀ = {formatPlainNumber(activeSpeedKms, 3)} km/s
                </text>
              </g>
            )}

            {/* Satellite icon (enlarged & labelled) */}
            <g transform={`translate(${satScreen.x.toFixed(1)}, ${satScreen.y.toFixed(1)})`}>
              <rect x="-11" y="-3" width="6" height="6" rx="1" fill="#38BDF8" />
              <rect x="5" y="-3" width="6" height="6" rx="1" fill="#38BDF8" />
              <rect
                x="-4"
                y="-4"
                width="8"
                height="8"
                rx="2"
                fill="#F8FAFC"
                stroke="#0F172A"
                strokeWidth="1"
              />
            </g>

            {/* Scale badge (RTL start = right edge) */}
            <text
              x={VIEW_W - 10}
              y={17}
              direction="rtl"
              fill={showNotToScale ? "#FDE047" : "#CBD5E1"}
              fontSize="10.5"
              fontWeight="600"
              textAnchor="start"
            >
              {scaleBadge}
            </text>
          </svg>
        </div>
      )}

      {/* Top-start compact live readout (hidden in ground-track mode to avoid overlap) */}
      {!isGroundTrackView && (
        <div
          dir="ltr"
          data-testid="live-readout-pill"
          className="pointer-events-none absolute start-2 top-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-lg border border-slate-700/80 bg-slate-950/85 px-2 py-1 text-[11px] font-semibold text-slate-100 tabular-nums sm:text-xs"
        >
          <span>h={Math.round(diagnostics.altitudeM / 1000)}km</span>
          <span>v={(diagnostics.speedMps / 1000).toFixed(2)}km/s</span>
          <span className="text-rose-300">g/g₀={gRatioLive.toFixed(2)}</span>
          {!compact && (
            <span className="text-amber-300">
              F={formatPlainNumber(diagnostics.gravitationalForceN, 3)}N
            </span>
          )}
        </div>
      )}

      {/* Camera zoom badge when manually zoomed/panned */}
      {!compact && cam.camera.mode === "manual" && !isGroundTrackView && (
        <span
          dir="ltr"
          data-testid="camera-zoom-badge"
          className="pointer-events-none absolute end-2 bottom-2 rounded-full border border-sky-400/45 bg-slate-950/85 px-2 py-0.5 text-[11px] font-bold text-sky-200 tabular-nums"
        >
          {cam.camera.zoom.toFixed(1)}×
        </span>
      )}

      {/* Outcome badge (hidden in ground-track mode where condition pills show status) */}
      {!isGroundTrackView && (
        <span
          data-testid="orbit-outcome-badge"
          className={cn(
            "pointer-events-none absolute start-2 bottom-2 rounded-full border px-2.5 py-0.5 text-xs font-bold",
            outcomeInfo.cls
          )}
        >
          {outcomeInfo.text}
          {sim.classification === "elliptic" && sim.elements.isNearCircular
            ? " تقريباً"
            : ""}
        </span>
      )}

      {bodyNotice && (
        <span className="pointer-events-none absolute end-2 top-10 rounded-lg border border-sky-400/50 bg-slate-950/90 px-3 py-1 text-xs font-semibold text-sky-100">
          {bodyNotice}
        </span>
      )}
    </div>
  )

  const cameraToolbar = !compact && frameMode === "inertial" && (
    <div
      data-testid="orbit-camera-toolbar"
      className="flex shrink-0 items-center justify-between gap-1 overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/90 px-1.5 py-1 text-xs whitespace-nowrap"
    >
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          data-testid="zoom-in-btn"
          aria-label="تكبير المشهد"
          onClick={() => cam.zoomBy(1.3)}
          className="inline-flex size-7 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-100 sm:size-8"
        >
          <PlusIcon className="size-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          data-testid="zoom-out-btn"
          aria-label="تصغير المشهد"
          onClick={() => cam.zoomBy(1 / 1.3)}
          className="inline-flex size-7 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-100 sm:size-8"
        >
          <MinusIcon className="size-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          data-testid="zoom-preset-1x"
          onClick={() => cam.setZoomPreset(1)}
          className="min-h-7 rounded-lg border border-slate-700 bg-slate-800 px-1.5 font-bold text-slate-200 tabular-nums sm:min-h-8 sm:px-2"
        >
          1×
        </button>
        <button
          type="button"
          data-testid="zoom-preset-2x"
          onClick={() => cam.setZoomPreset(2)}
          className="min-h-7 rounded-lg border border-slate-700 bg-slate-800 px-1.5 font-bold text-slate-200 tabular-nums sm:min-h-8 sm:px-2"
        >
          2×
        </button>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          data-testid="pan-mode-btn"
          aria-pressed={cam.panToolEnabled}
          onClick={() => cam.setPanToolEnabled((v) => !v)}
          className={cn(
            "inline-flex min-h-7 items-center gap-1 rounded-lg border px-1.5 font-bold sm:min-h-8 sm:px-2",
            cam.panToolEnabled
              ? "border-sky-400 bg-sky-500/25 text-white"
              : "border-slate-700 bg-slate-800 text-slate-200"
          )}
        >
          <HandIcon className="size-3.5" aria-hidden="true" />
          <span>تحريك</span>
        </button>
        <button
          type="button"
          data-testid="fit-orbit-btn"
          onClick={() => cam.fitToWorldBounds(sim.bounds, 26)}
          className="inline-flex min-h-7 items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-1.5 font-bold text-slate-200 sm:min-h-8 sm:px-2"
        >
          <Maximize2Icon className="size-3.5" aria-hidden="true" />
          <span>ملاءمة</span>
        </button>
        <button
          type="button"
          data-testid="reset-camera-btn"
          aria-label="إعادة ضبط العرض"
          onClick={cam.resetCamera}
          className="inline-flex size-7 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-200 sm:size-8"
        >
          <RotateCcwIcon className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )

  const launchControls = (
    <OrbitLaunchControls
      bodyId={bodyId}
      altitudeKm={activeAltKm}
      launchSpeedKms={activeSpeedKms}
      directionDeg={directionDeg}
      satMassKg={satMassKg}
      prograde={prograde}
      inclinationDeg={inclinationDeg}
      frameMode={frameMode}
      allowBodySwitch={allowBodySwitch}
      altitudeControlled={controlledAltitudeKm !== undefined}
      speedControlled={controlledSpeedKms !== undefined}
      compact={compact}
      defaultExpanded
      onBodyChange={handleBodyChange}
      onAltitudeChange={handleAltitudeChange}
      onSpeedChange={handleSpeedChange}
      onDirectionChange={handleDirectionChange}
      onMassChange={handleMassChange}
      onProgradeChange={handleProgradeChange}
      onInclinationChange={handleInclinationChange}
      onFrameModeChange={setFrameMode}
    />
  )

  const telemetryPanel = (
    <OrbitTelemetry
      diagnostics={diagnostics}
      sim={sim}
      simTimeS={simTimeS}
      satelliteMassKg={satMassKg}
    />
  )

  const layersPanel = (
    <OrbitLayerControls layers={layers} onToggle={toggleLayer} />
  )

  const comparisonPanel = (
    <OrbitComparisonPanel
      runs={savedRuns}
      onSaveCurrent={handleSaveRun}
      onToggleRunVisible={(id) =>
        setSavedRuns((prev) =>
          prev.map((r) => (r.id === id ? { ...r, visible: !r.visible } : r))
        )
      }
      onDeleteRun={(id) =>
        setSavedRuns((prev) => prev.filter((r) => r.id !== id))
      }
      onClearAll={() => setSavedRuns([])}
    />
  )

  const predictionPanel = requireGuess && (
    <OrbitPredictionPanel
      guess={activeGuess}
      onSelectGuess={(outcome) =>
        setGuessState({ outcome, fingerprint: physicsFingerprint })
      }
      actualOutcome={sim.outcome}
      explanationAr={explanationAr}
      launched={launched}
      isStale={isGuessStale}
      detailAr={
        sim.elements.periodS !== null
          ? `الطاقة النوعية ε = ${formatPlainNumber(sim.elements.specificEnergyJPerKg / 1e6, 3)} MJ/kg، الاختلاف المركزي e = ${formatPlainNumber(sim.elements.eccentricity, 3)}.`
          : `طاقة المسار غير سالبة (ε ≥ 0) لذلك المسار مفتوح ولا يملك دوراً مغلقاً.`
      }
    />
  )

  const timelineBar = (
    <OrbitTimeline
      running={running}
      launched={launched}
      launchDisabled={launchBlockedByGuess}
      simTimeS={simTimeS}
      durationS={sim.durationS}
      stepSizeS={stepSizeS}
      speedMult={speedMult}
      events={sim.events}
      reducedMotion={reducedMotion}
      onTogglePlay={handleTogglePlay}
      onReset={handleReset}
      onSeekStart={handleSeekStart}
      onSeek={handleSeek}
      onStep={handleStep}
      onSpeedChange={setSpeedMult}
    />
  )

  // Compact mode for lesson screens & «علّمه» teach-back proofs
  if (compact) {
    return (
      <div
        data-testid="orbit-lab-scene"
        className="flex h-full min-h-0 w-full flex-col gap-1.5 text-slate-100"
      >
        {viewportBlock}
        {predictionPanel}
        {timelineBar}
        <div className="max-h-[140px] shrink-0 overflow-y-auto">
          {launchControls}
        </div>
      </div>
    )
  }

  // Full scientific workbench layout:
  // Desktop (lg+): dominant viewport + side instrument rail + full-width timeline
  // Mobile: viewport + camera strip + timeline + single compact tabbed drawer (internal scroll only)
  return (
    <div
      data-testid="orbit-lab-scene"
      className="flex h-full min-h-0 w-full flex-col gap-2 text-slate-100"
    >
      <div className="grid min-h-0 flex-1 gap-2 lg:grid-cols-[minmax(0,1fr)_336px]">
        {/* Dominant viewport column */}
        <div className="flex min-h-0 flex-col gap-1.5">
          {viewportBlock}
          {cameraToolbar}
          {predictionPanel}
        </div>

        {isDesktop ? (
          /* Desktop side instrument rail (single DOM instance — zero duplicate IDs) */
          <aside className="flex min-h-0 flex-col gap-2 overflow-y-auto pe-1">
            {launchControls}
            {telemetryPanel}
            {layersPanel}
            {comparisonPanel}
          </aside>
        ) : (
          /* Mobile compact tabbed panel (no document scroll!) */
          <div className="flex max-h-[24dvh] min-h-0 shrink-0 flex-col gap-1 sm:max-h-[28dvh]">
            <div
              className="grid shrink-0 grid-cols-4 gap-1 rounded-xl border border-slate-800 bg-slate-950/90 p-1 text-xs font-bold"
              role="tablist"
              aria-label="أدوات المختبر"
            >
              {(
                [
                  ["controls", "الإطلاق"],
                  ["telemetry", "القياسات"],
                  ["layers", "الطبقات"],
                  ["compare", "المقارنة"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={mobileTab === key}
                  data-testid={`mobile-tab-${key}`}
                  onClick={() => setMobileTab(key)}
                  className={cn(
                    "min-h-8 rounded-lg px-1.5",
                    mobileTab === key
                      ? "bg-sky-500 text-slate-950"
                      : "text-slate-300"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              {mobileTab === "controls" && launchControls}
              {mobileTab === "telemetry" && telemetryPanel}
              {mobileTab === "layers" && layersPanel}
              {mobileTab === "compare" && comparisonPanel}
            </div>
          </div>
        )}
      </div>

      {/* Full-width deterministic timeline bar */}
      <div className="shrink-0">{timelineBar}</div>
    </div>
  )
}
