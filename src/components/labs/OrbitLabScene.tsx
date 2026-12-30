import { PauseIcon, PlayIcon, RotateCcwIcon } from "lucide-react"
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
} from "react"

import { ProceduralEarthSvg } from "@/components/lesson/OrbitFigures"
import type { OrbitLabSnapshot } from "@/engine/missions/orbits"
import {
  BODIES,
  CircularOrbit,
  EllipticOrbit,
  type OrbitOutcome,
  type OrbitState,
} from "@/engine/physics/orbits"
import { formatPlainNumber } from "@/engine/units"
import { cn } from "@/lib/utils"

const VIEW_W = 520
const VIEW_H = 340
const CX = VIEW_W / 2
const CY = VIEW_H / 2 + 6
const EARTH = BODIES.earth
const G0 = CircularOrbit.gravityAccel(EARTH.massKg, EARTH.radiusM)

const OUTCOME_LABELS: Record<OrbitOutcome, { text: string; cls: string }> = {
  impact: {
    text: "يسقط",
    cls: "bg-rose-500/20 text-rose-200 border-rose-400/40",
  },
  circle: {
    text: "مدار دائري",
    cls: "bg-emerald-500/20 text-emerald-200 border-emerald-400/40",
  },
  ellipse: {
    text: "مدار إهليلجي",
    cls: "bg-amber-500/20 text-amber-200 border-amber-400/40",
  },
  escape: {
    text: "يفلت",
    cls: "bg-violet-500/20 text-violet-200 border-violet-400/40",
  },
}

const TIME_SPEEDS = [0.5, 1, 3, 6] as const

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
}

export function OrbitLabScene(props: OrbitLabSceneProps) {
  return <OrbitLabSceneInner key={props.resetKey ?? "default"} {...props} />
}

function OrbitLabSceneInner({
  initialSnapshot,
  onSnapshotChange,
  compact = false,
  controlledSpeedKms,
  controlledAltitudeKm,
  requireGuess = false,
}: OrbitLabSceneProps) {
  const [altitudeKm, setAltitudeKm] = useState<number>(
    initialSnapshot?.altitudeKm ?? 400
  )
  const [launchSpeedKms, setLaunchSpeedKms] = useState<number>(
    initialSnapshot?.launchSpeedKms ?? 7.67
  )
  const [satMassKg, setSatMassKg] = useState<number>(
    initialSnapshot?.satMassKg ?? 500
  )
  const [latitudeDeg, setLatitudeDeg] = useState<number>(
    initialSnapshot?.latitudeDeg ?? 0
  )
  const [prograde, setPrograde] = useState<boolean>(
    initialSnapshot?.prograde ?? true
  )
  const [running, setRunning] = useState<boolean>(false)
  const [launched, setLaunched] = useState<boolean>(
    initialSnapshot?.launched ?? false
  )
  const [speedMult, setSpeedMult] = useState<number>(1)
  const [guess, setGuess] = useState<OrbitOutcome | null>(null)
  const [readout, setReadout] = useState({
    t: 0,
    hKm: altitudeKm,
    vKms: launchSpeedKms,
    gRatio: 1,
  })

  const activeAltKm = controlledAltitudeKm ?? altitudeKm
  const activeSpeedKms = controlledSpeedKms ?? launchSpeedKms

  const body = BODIES[initialSnapshot?.bodyId ?? "earth"]
  const r0 = body.radiusM + activeAltKm * 1000
  const v0 = activeSpeedKms * 1000

  const orbitSpec = useMemo(
    () => EllipticOrbit.fromLaunch(body.massKg, body.radiusM, r0, v0),
    [body.massKg, body.radiusM, r0, v0]
  )

  const rk4Data = useMemo(() => {
    if (orbitSpec.outcome === "circle" || orbitSpec.outcome === "ellipse")
      return null
    return EllipticOrbit.integrateRK4(
      body.massKg,
      body.radiusM,
      r0,
      v0,
      20,
      420
    )
  }, [orbitSpec.outcome, body.massKg, body.radiusM, r0, v0])

  // Choose scale so Earth + orbit stay cleanly inside the dark viewport and to scale.
  const worldRadiusM = useMemo(() => {
    const targetR =
      orbitSpec.outcome === "ellipse" && Number.isFinite(orbitSpec.rApo)
        ? Math.min(orbitSpec.rApo, body.radiusM * 4.5)
        : r0
    return Math.max(body.radiusM * 2.2, targetR * 1.18)
  }, [orbitSpec, r0, body.radiusM])

  const pxPerM = (Math.min(VIEW_W, VIEW_H) * 0.44) / worldRadiusM
  const earthPx = Math.max(20, body.radiusM * pxPerM)

  const containerRef = useRef<HTMLDivElement | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const satRef = useRef<SVGGElement | null>(null)
  const gravRef = useRef<SVGGElement | null>(null)
  const simTimeRef = useRef<number>(0)
  const draggingRef = useRef<boolean>(false)
  const inViewRef = useRef<boolean>(true)
  const reducedMotionRef = useRef<boolean>(false)
  const starsRef = useRef<
    Array<{ x: number; y: number; r: number; a: number }>
  >([])
  const trailRef = useRef<Array<{ x: number; y: number; dot: boolean }>>([])
  const lastDotTimeRef = useRef<number>(-9999)

  // Notify parent for live engine mission & teach-back checks
  useEffect(() => {
    onSnapshotChange?.({
      bodyId: body.id,
      altitudeKm: activeAltKm,
      launchSpeedKms: activeSpeedKms,
      satMassKg,
      latitudeDeg,
      prograde,
      launched,
    })
  }, [
    body.id,
    activeAltKm,
    activeSpeedKms,
    satMassKg,
    latitudeDeg,
    prograde,
    launched,
    onSnapshotChange,
  ])

  // Deterministic quiet starfield generated once
  useEffect(() => {
    const stars: Array<{ x: number; y: number; r: number; a: number }> = []
    let seed = 42
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296
      return seed / 4294967296
    }
    for (let i = 0; i < 65; i++) {
      stars.push({
        x: rand() * VIEW_W,
        y: rand() * VIEW_H,
        r: 0.6 + rand() * 1.1,
        a: 0.25 + rand() * 0.55,
      })
    }
    starsRef.current = stars
  }, [])

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    reducedMotionRef.current = mq.matches
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches
    }
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.05 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const getOrbitState = useCallback(
    (t: number): OrbitState & { done: boolean } => {
      if (orbitSpec.outcome === "circle" || orbitSpec.outcome === "ellipse") {
        const s = EllipticOrbit.stateAt(t, orbitSpec)
        return { ...s, done: false }
      }
      if (rk4Data && rk4Data.points.length > 0) {
        const dt = 20
        const idx = Math.min(rk4Data.points.length - 1, Math.floor(t / dt))
        const p = rk4Data.points[idx]
        return { ...p, done: idx >= rk4Data.points.length - 1 }
      }
      return {
        t: 0,
        x: 0,
        y: r0,
        vx: v0,
        vy: 0,
        ax: 0,
        ay: -CircularOrbit.gravityAccel(body.massKg, r0),
        r: r0,
        v: v0,
        theta: Math.PI / 2,
        done: false,
      }
    },
    [orbitSpec, rk4Data, r0, v0, body.massKg]
  )

  const paintCanvas = useCallback(() => {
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

    // Quiet stars
    for (const s of starsRef.current) {
      ctx.fillStyle = `rgba(226, 232, 240, ${s.a.toFixed(2)})`
      ctx.beginPath()
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
      ctx.fill()
    }

    // Glowing trail
    const trail = trailRef.current
    if (trail.length > 1) {
      ctx.strokeStyle = "rgba(56, 189, 248, 0.72)"
      ctx.lineWidth = 2
      ctx.beginPath()
      for (let i = 0; i < trail.length; i++) {
        const pt = trail[i]
        if (i === 0) ctx.moveTo(pt.x, pt.y)
        else ctx.lineTo(pt.x, pt.y)
      }
      ctx.stroke()

      // Equal-time strobe dots reveal speed changes
      for (const pt of trail) {
        if (!pt.dot) continue
        ctx.fillStyle = "#FDE047"
        ctx.beginPath()
        ctx.arc(pt.x, pt.y, 2.5, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }, [])

  const applySatDOM = useCallback(
    (st: OrbitState) => {
      const sx = CX + st.x * pxPerM
      const sy = CY - st.y * pxPerM
      if (satRef.current) {
        satRef.current.setAttribute(
          "transform",
          `translate(${sx.toFixed(1)}, ${sy.toFixed(1)})`
        )
      }
      if (gravRef.current) {
        const gVal = CircularOrbit.gravityAccel(body.massKg, st.r)
        const gRatio = gVal / G0
        const arrowLen = Math.min(54, Math.max(14, 42 * gRatio))
        const ux = -st.x / Math.max(1, st.r)
        const uy = st.y / Math.max(1, st.r)
        const x2 = sx + ux * arrowLen
        const y2 = sy + uy * arrowLen
        const line = gravRef.current.querySelector("line")
        const poly = gravRef.current.querySelector("polygon")
        if (line) {
          line.setAttribute("x1", sx.toFixed(1))
          line.setAttribute("y1", sy.toFixed(1))
          line.setAttribute("x2", x2.toFixed(1))
          line.setAttribute("y2", y2.toFixed(1))
        }
        if (poly) {
          const px = -uy
          const py = ux
          const tip = `${(x2 + ux * 6).toFixed(1)},${(y2 + uy * 6).toFixed(1)}`
          const b1 = `${(x2 - ux * 2 + px * 4).toFixed(1)},${(y2 - uy * 2 + py * 4).toFixed(1)}`
          const b2 = `${(x2 - ux * 2 - px * 4).toFixed(1)},${(y2 - uy * 2 - py * 4).toFixed(1)}`
          poly.setAttribute("points", `${tip} ${b1} ${b2}`)
        }
      }
    },
    [body.massKg, pxPerM]
  )

  // Reset visual state whenever altitude/speed change before launch
  useEffect(() => {
    if (running) return
    const st = getOrbitState(simTimeRef.current)
    applySatDOM(st)
    paintCanvas()
  }, [
    activeAltKm,
    activeSpeedKms,
    running,
    getOrbitState,
    applySatDOM,
    paintCanvas,
  ])

  // Main 60 fps RAF loop
  useEffect(() => {
    if (!running) return
    let rafId = 0
    let lastTs = performance.now()
    const physRate = 240 // physics seconds per real second at 1×

    const tick = (now: number) => {
      if (!inViewRef.current) {
        lastTs = now
        rafId = requestAnimationFrame(tick)
        return
      }
      const realDt = Math.min(0.05, (now - lastTs) / 1000)
      lastTs = now
      const simDt =
        realDt * physRate * speedMult * (reducedMotionRef.current ? 0.5 : 1)
      simTimeRef.current += simDt
      const st = getOrbitState(simTimeRef.current)
      const sx = CX + st.x * pxPerM
      const sy = CY - st.y * pxPerM
      const dotInterval = 320
      const dropDot = simTimeRef.current - lastDotTimeRef.current >= dotInterval
      if (dropDot) lastDotTimeRef.current = simTimeRef.current
      trailRef.current.push({ x: sx, y: sy, dot: dropDot })
      if (trailRef.current.length > 360) trailRef.current.shift()

      applySatDOM(st)
      paintCanvas()

      const gRatio = CircularOrbit.gravityAccel(body.massKg, st.r) / G0
      setReadout({
        t: Math.round(simTimeRef.current),
        hKm: Math.round((st.r - body.radiusM) / 1000),
        vKms: Number((st.v / 1000).toFixed(2)),
        gRatio: Number(gRatio.toFixed(2)),
      })

      if (st.done) {
        setRunning(false)
        return
      }
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [
    running,
    speedMult,
    getOrbitState,
    applySatDOM,
    paintCanvas,
    body.massKg,
    body.radiusM,
    pxPerM,
  ])

  // Pointer-capture slingshot velocity arrow drag along tangent (+x at launch point)
  const updateSpeedFromPointer = useCallback((clientX: number) => {
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    const svgX = ((clientX - rect.left) / rect.width) * VIEW_W
    const arrowPx = Math.max(20, Math.min(130, svgX - CX))
    const newSpeed = 4 + ((arrowPx - 20) / 110) * 8 // 4 to 12 km/s
    setLaunchSpeedKms(Number(newSpeed.toFixed(2)))
    simTimeRef.current = 0
    trailRef.current = []
    lastDotTimeRef.current = -9999
    setLaunched(false)
    setRunning(false)
  }, [])

  const onHandlePointerDown = (e: PointerEvent<SVGCircleElement>) => {
    if (controlledSpeedKms !== undefined) return
    draggingRef.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    updateSpeedFromPointer(e.clientX)
  }

  const onHandlePointerMove = (e: PointerEvent<SVGCircleElement>) => {
    if (!draggingRef.current) return
    updateSpeedFromPointer(e.clientX)
  }

  const onHandlePointerUp = (e: PointerEvent<SVGCircleElement>) => {
    draggingRef.current = false
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  function handleLaunchToggle() {
    if (running) {
      setRunning(false)
      return
    }
    if (!launched) {
      simTimeRef.current = 0
      trailRef.current = []
      lastDotTimeRef.current = -9999
    }
    setLaunched(true)
    setRunning(true)
  }

  function handleReset() {
    setRunning(false)
    setLaunched(false)
    simTimeRef.current = 0
    trailRef.current = []
    lastDotTimeRef.current = -9999
    const st = getOrbitState(0)
    applySatDOM(st)
    paintCanvas()
    setReadout({
      t: 0,
      hKm: Math.round(activeAltKm),
      vKms: Number(activeSpeedKms.toFixed(2)),
      gRatio: Number(
        (CircularOrbit.gravityAccel(body.massKg, r0) / G0).toFixed(2)
      ),
    })
  }

  // Preview trajectory dashed path before launch
  const previewPath = useMemo(() => {
    const pts: string[] = []
    if (orbitSpec.outcome === "circle" || orbitSpec.outcome === "ellipse") {
      const steps = 96
      for (let i = 0; i <= steps; i++) {
        const st = EllipticOrbit.stateAt(
          (orbitSpec.periodS * i) / steps,
          orbitSpec
        )
        const sx = CX + st.x * pxPerM
        const sy = CY - st.y * pxPerM
        pts.push(`${i === 0 ? "M" : "L"}${sx.toFixed(1)},${sy.toFixed(1)}`)
      }
    } else if (rk4Data) {
      for (let i = 0; i < rk4Data.points.length; i += 2) {
        const p = rk4Data.points[i]
        const sx = CX + p.x * pxPerM
        const sy = CY - p.y * pxPerM
        pts.push(`${i === 0 ? "M" : "L"}${sx.toFixed(1)},${sy.toFixed(1)}`)
      }
    }
    return pts.join(" ")
  }, [orbitSpec, rk4Data, pxPerM])

  const startY = CY - r0 * pxPerM
  const arrowLenPx = Math.max(
    20,
    Math.min(130, 20 + ((activeSpeedKms - 4) / 8) * 110)
  )
  const outcomeInfo = OUTCOME_LABELS[orbitSpec.outcome]
  const launchBlockedByGuess = requireGuess && !launched && guess === null
  const displayGRatio = launched
    ? readout.gRatio
    : Number((CircularOrbit.gravityAccel(body.massKg, r0) / G0).toFixed(2))

  return (
    <div
      data-testid="orbit-lab-scene"
      className={cn(
        "flex h-full min-h-0 w-full flex-col gap-2 text-slate-100",
        compact ? "" : "gap-2.5"
      )}
    >
      {/* Aspect-locked dark-space stage (always dark in both themes) */}
      <div
        ref={containerRef}
        className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-2xl border border-slate-700/80 bg-[#060B18]"
        style={{ containerType: "size" }}
      >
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
            className="stage absolute inset-0 h-full w-full"
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            role="img"
            aria-label="محاكاة مدار القمر الصناعي حول الأرض"
          >
            {/* Preview dashed orbit */}
            {!launched && previewPath && (
              <path
                d={previewPath}
                fill="none"
                stroke="#38BDF8"
                strokeWidth="1.6"
                strokeDasharray="5 4"
                opacity="0.48"
              />
            )}

            {/* Equatorial reference line */}
            <line
              x1={CX - earthPx * 1.6}
              y1={CY}
              x2={CX + earthPx * 1.6}
              y2={CY}
              stroke="#334155"
              strokeWidth="1"
              strokeDasharray="3 4"
              opacity="0.6"
            />

            <ProceduralEarthSvg cx={CX} cy={CY} r={earthPx} idSuffix="lab" />

            {/* Live gravity force vector toward center */}
            <g ref={gravRef}>
              <line
                x1={CX}
                y1={startY}
                x2={CX}
                y2={startY + 34}
                stroke="#FB7185"
                strokeWidth="2.8"
              />
              <polygon
                points={`${CX},${startY + 40} ${CX - 4},${startY + 32} ${CX + 4},${startY + 32}`}
                fill="#FB7185"
              />
            </g>

            {/* Slingshot tangential velocity handle (pre-launch only) */}
            {!launched && (
              <g>
                <line
                  x1={CX}
                  y1={startY}
                  x2={CX + arrowLenPx}
                  y2={startY}
                  stroke="#38BDF8"
                  strokeWidth="3"
                />
                <polygon
                  points={`${CX + arrowLenPx + 7},${startY} ${CX + arrowLenPx - 2},${startY - 4.5} ${CX + arrowLenPx - 2},${startY + 4.5}`}
                  fill="#38BDF8"
                />
                <circle
                  cx={CX + arrowLenPx}
                  cy={startY}
                  r="14"
                  fill="rgba(56, 189, 248, 0.22)"
                  stroke="#7DD3FC"
                  strokeWidth="2"
                  className={
                    controlledSpeedKms === undefined ? "cursor-ew-resize" : ""
                  }
                  tabIndex={controlledSpeedKms === undefined ? 0 : -1}
                  role="slider"
                  aria-label="اسحب لتغيير السرعة المماسية الابتدائية"
                  aria-valuemin={4}
                  aria-valuemax={12}
                  aria-valuenow={activeSpeedKms}
                  onPointerDown={onHandlePointerDown}
                  onPointerMove={onHandlePointerMove}
                  onPointerUp={onHandlePointerUp}
                  onKeyDown={(e) => {
                    if (controlledSpeedKms !== undefined) return
                    if (e.key === "ArrowRight")
                      setLaunchSpeedKms((s) =>
                        Math.min(12, Number((s + 0.1).toFixed(2)))
                      )
                    if (e.key === "ArrowLeft")
                      setLaunchSpeedKms((s) =>
                        Math.max(4, Number((s - 0.1).toFixed(2)))
                      )
                  }}
                />
                <text
                  x={CX + arrowLenPx / 2}
                  y={startY - 18}
                  fill="#7DD3FC"
                  fontSize="11.5"
                  fontWeight="700"
                  textAnchor="middle"
                >
                  v₀ = {formatPlainNumber(activeSpeedKms, 3)} km/s
                </text>
              </g>
            )}

            {/* Satellite icon (enlarged & labelled) */}
            <g ref={satRef} transform={`translate(${CX}, ${startY})`}>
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

            {/* Enlarged icon label / solar-system scale badge (RTL start = right edge) */}
            <text
              x={VIEW_W - 12}
              y={18}
              direction="rtl"
              fill="#CBD5E1"
              fontSize="11"
              fontWeight="600"
              textAnchor="start"
            >
              {body.isScaleAccurate ? "الأيقونة مكبّرة" : "ليس بالمقياس"}
            </text>
          </svg>
        </div>

        {/* Live telemetry strip */}
        <div
          dir="ltr"
          className="pointer-events-none absolute start-2 top-2 flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-950/80 px-2.5 py-1 text-xs font-semibold text-slate-100 tabular-nums sm:text-sm"
        >
          <span>h={launched ? readout.hKm : Math.round(activeAltKm)}km</span>
          <span>
            v={launched ? readout.vKms : activeSpeedKms.toFixed(2)}km/s
          </span>
          <span className="text-rose-300">g/g₀={displayGRatio}</span>
        </div>

        <span
          className={cn(
            "pointer-events-none absolute start-2 bottom-2 rounded-full border px-2.5 py-0.5 text-xs font-bold sm:text-sm",
            outcomeInfo.cls
          )}
        >
          {outcomeInfo.text}
        </span>
      </div>

      {/* Optional guess bar before launch */}
      {requireGuess && !launched && (
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm">
          <span className="font-bold text-slate-200">توقّع المسار:</span>
          {(["impact", "circle", "ellipse", "escape"] as OrbitOutcome[]).map(
            (opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setGuess(opt)}
                className={cn(
                  "rounded-lg border px-2.5 py-1 font-bold",
                  guess === opt
                    ? "border-sky-400 bg-sky-500/30 text-white"
                    : "border-slate-700 bg-slate-800 text-slate-300"
                )}
              >
                {OUTCOME_LABELS[opt].text}
              </button>
            )
          )}
        </div>
      )}

      {/* Compact control bar */}
      <div className="flex flex-col gap-1.5 rounded-2xl border border-slate-700/80 bg-slate-900 px-3 py-2 text-slate-100">
        {controlledAltitudeKm === undefined && (
          <div className="flex items-center gap-2 text-sm">
            <label
              htmlFor="orbit-alt"
              className="shrink-0 font-bold text-slate-200"
            >
              الارتفاع
            </label>
            <input
              id="orbit-alt"
              type="range"
              min={200}
              max={6000}
              step={100}
              value={altitudeKm}
              onChange={(e) => {
                setAltitudeKm(Number(e.target.value))
                setRunning(false)
                setLaunched(false)
                simTimeRef.current = 0
                trailRef.current = []
              }}
              className="h-7 flex-1 accent-sky-400"
            />
            <span
              dir="ltr"
              className="w-16 text-end font-bold text-sky-300 tabular-nums"
            >
              {altitudeKm} km
            </span>
          </div>
        )}

        {controlledSpeedKms === undefined && (
          <div className="flex items-center gap-2 text-sm">
            <label
              htmlFor="orbit-spd"
              className="shrink-0 font-bold text-slate-200"
            >
              السرعة
            </label>
            <input
              id="orbit-spd"
              type="range"
              min={4}
              max={12}
              step={0.05}
              value={launchSpeedKms}
              onChange={(e) => {
                setLaunchSpeedKms(Number(e.target.value))
                setRunning(false)
                setLaunched(false)
                simTimeRef.current = 0
                trailRef.current = []
              }}
              className="h-7 flex-1 accent-sky-400"
            />
            <span
              dir="ltr"
              className="w-20 text-end font-bold text-sky-300 tabular-nums"
            >
              {launchSpeedKms.toFixed(2)} km/s
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid="orbit-launch-btn"
              disabled={launchBlockedByGuess}
              onClick={handleLaunchToggle}
              className={cn(
                "inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3.5 text-sm font-bold text-white transition-transform active:scale-95",
                launchBlockedByGuess
                  ? "cursor-not-allowed bg-slate-700 text-slate-400"
                  : running
                    ? "bg-amber-600"
                    : "bg-sky-600"
              )}
            >
              {running ? (
                <>
                  <PauseIcon className="size-4" aria-hidden="true" />
                  <span>إيقاف</span>
                </>
              ) : (
                <>
                  <PlayIcon
                    className="size-4 fill-current"
                    aria-hidden="true"
                  />
                  <span>{launched ? "متابعة" : "إطلاق"}</span>
                </>
              )}
            </button>
            <button
              type="button"
              aria-label="إعادة ضبط المحاكاة"
              onClick={handleReset}
              className="inline-flex size-9 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-slate-200"
            >
              <RotateCcwIcon className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-1">
            {TIME_SPEEDS.map((sp) => (
              <button
                key={sp}
                type="button"
                aria-pressed={speedMult === sp}
                onClick={() => setSpeedMult(sp)}
                className={cn(
                  "min-h-8 rounded-lg px-2 text-xs font-bold tabular-nums",
                  speedMult === sp
                    ? "bg-sky-500 text-slate-950"
                    : "bg-slate-800 text-slate-300"
                )}
              >
                {sp}×
              </button>
            ))}
          </div>

          {!compact && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-pressed={prograde}
                onClick={() => setPrograde((p) => !p)}
                className={cn(
                  "rounded-lg border px-2 py-1 text-xs font-bold",
                  prograde
                    ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                    : "border-slate-700 bg-slate-800 text-slate-300"
                )}
              >
                {prograde ? "نفس جهة الأرض" : "عكس الأرض"}
              </button>
              <button
                type="button"
                onClick={() => setLatitudeDeg((lat) => (lat === 0 ? 36 : 0))}
                className="rounded-lg border border-slate-700 bg-slate-800 px-2 py-1 text-xs font-bold text-slate-200"
              >
                {latitudeDeg === 0 ? "الاستواء 0°" : "الجزائر 36°"}
              </button>
              <button
                type="button"
                onClick={() => setSatMassKg((m) => (m === 500 ? 1800 : 500))}
                className="rounded-lg border border-slate-700 bg-slate-800 px-2 py-1 text-xs font-bold text-slate-200"
              >
                {satMassKg} kg
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
