import {
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  SplitSquareHorizontalIcon,
} from "lucide-react"
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
} from "react"

import {
  PLANE_SURFACES,
  getFrictionForSurface,
  type PlaneLabSnapshot,
  type SurfaceId,
} from "@/engine/missions/plane"
import { Plane, type PlaneParams } from "@/engine/physics/plane"
import { formatPlainNumber } from "@/engine/units"
import { cn } from "@/lib/utils"

// Generous bottom clearance so P arrow never clips below the floor slab
const VIEW_W = 520
const VIEW_H = 330
const FLOOR_Y = 258
const BASE_X_LEFT = 84
const PLANE_LEN_PX = 310
const LENGTH_M = 4
const PX_PER_M = PLANE_LEN_PX / LENGTH_M
const CRATE_W = 46
const CRATE_H = 34
const FORCE_SCALE = 2.8 // px per Newton

interface DustParticle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  r: number
}

export interface PlaneLabSceneProps {
  initialSnapshot?: Partial<PlaneLabSnapshot>
  resetKey?: string | number
  onSnapshotChange?: (snap: PlaneLabSnapshot) => void
  compact?: boolean
}

export function PlaneLabScene(props: PlaneLabSceneProps) {
  return <PlaneLabSceneInner key={props.resetKey ?? "default"} {...props} />
}

function PlaneLabSceneInner({
  initialSnapshot,
  onSnapshotChange,
  compact = false,
}: PlaneLabSceneProps) {
  const [angleDeg, setAngleDeg] = useState<number>(
    initialSnapshot?.angleDeg ?? 30
  )
  const [surfaceId, setSurfaceId] = useState<SurfaceId>(
    initialSnapshot?.surfaceId ?? "wood"
  )
  const [splitP, setSplitP] = useState<boolean>(
    initialSnapshot?.splitP ?? false
  )
  const [running, setRunning] = useState<boolean>(false)
  const [launched, setLaunched] = useState<boolean>(
    initialSnapshot?.launched ?? false
  )
  const [readout, setReadout] = useState({ t: 0, x: 0, v: 0 })

  // Notify parent for live engine mission checks
  useEffect(() => {
    onSnapshotChange?.({
      angleDeg,
      surfaceId,
      splitP,
      launched,
      massKg: 2,
      g: 10,
      lengthM: LENGTH_M,
    })
  }, [angleDeg, surfaceId, splitP, launched, onSnapshotChange])

  const containerRef = useRef<HTMLDivElement | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const crateRef = useRef<SVGGElement | null>(null)
  const forcesRef = useRef<SVGGElement | null>(null)
  const simTimeRef = useRef<number>(0)
  const draggingAngleRef = useRef<boolean>(false)
  const dustRef = useRef<DustParticle[]>([])
  const inViewRef = useRef<boolean>(true)
  const reducedMotionRef = useRef<boolean>(false)

  const frictionN = useMemo(() => getFrictionForSurface(surfaceId), [surfaceId])

  const params: PlaneParams = useMemo(
    () => ({
      angleDeg,
      massKg: 2,
      g: 10,
      frictionN,
      lengthM: LENGTH_M,
    }),
    [angleDeg, frictionN]
  )

  const forces = useMemo(() => Plane.forces(params), [params])
  const derived = useMemo(() => Plane.derive(params), [params])
  const tEnd = derived.tEnd.value

  const rad = (angleDeg * Math.PI) / 180
  const baseRightX = BASE_X_LEFT + Math.cos(rad) * PLANE_LEN_PX
  const topLeftX = BASE_X_LEFT
  const topLeftY = FLOOR_Y - Math.sin(rad) * PLANE_LEN_PX

  const getCratePose = useCallback(
    (xM: number) => {
      const distPx = xM * PX_PER_M + CRATE_W * 0.55
      const clampedDist = Math.min(
        PLANE_LEN_PX - CRATE_W * 0.55,
        Math.max(CRATE_W * 0.55, distPx)
      )
      const surfaceX = topLeftX + Math.cos(rad) * clampedDist
      const surfaceY = topLeftY + Math.sin(rad) * clampedDist
      const gx = surfaceX + Math.sin(rad) * (CRATE_H / 2)
      const gy = surfaceY - Math.cos(rad) * (CRATE_H / 2)
      return { gx, gy, surfaceX, surfaceY }
    },
    [topLeftX, topLeftY, rad]
  )

  const drawCanvas = useCallback(
    (currentT: number, dt: number, isAnimating: boolean) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext("2d")
      if (!ctx) return

      ctx.clearRect(0, 0, VIEW_W, VIEW_H)

      const tau = 0.25
      const maxGhosts = Math.floor(currentT / tau)
      for (let i = 0; i <= maxGhosts; i++) {
        const gt = i * tau
        if (currentT - gt < 0.08 && !reducedMotionRef.current) continue
        const st = Plane.state(gt, params)
        if (st.isStatic && i > 0) break
        const pose = getCratePose(st.x)
        ctx.save()
        ctx.translate(pose.gx, pose.gy)
        ctx.rotate(rad)
        ctx.strokeStyle = "rgba(67, 56, 202, 0.34)"
        ctx.fillStyle = "rgba(67, 56, 202, 0.06)"
        ctx.lineWidth = 1.4
        ctx.setLineDash([4, 3])
        ctx.strokeRect(-CRATE_W / 2, -CRATE_H / 2, CRATE_W, CRATE_H)
        ctx.fillRect(-CRATE_W / 2, -CRATE_H / 2, CRATE_W, CRATE_H)
        ctx.restore()
      }

      if (reducedMotionRef.current || frictionN <= 0) {
        dustRef.current = []
        return
      }

      const curState = Plane.state(currentT, params)
      if (isAnimating && !curState.isStatic && curState.v > 0.08) {
        const pose = getCratePose(curState.x)
        const rearX = pose.surfaceX - Math.cos(rad) * (CRATE_W * 0.45)
        const rearY = pose.surfaceY - Math.sin(rad) * (CRATE_W * 0.45)
        if (Math.random() < 0.55) {
          dustRef.current.push({
            x: rearX,
            y: rearY,
            vx:
              -Math.cos(rad) * (16 + Math.random() * 14) +
              (Math.random() - 0.5) * 8,
            vy: -Math.sin(rad) * 10 - 8 - Math.random() * 10,
            life: 0,
            maxLife: 0.45 + Math.random() * 0.25,
            r: 2.5 + Math.random() * 3,
          })
        }
      }

      const nextParticles: DustParticle[] = []
      for (const p of dustRef.current) {
        p.life += dt
        if (p.life >= p.maxLife) continue
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.r += 4 * dt
        const alpha = (1 - p.life / p.maxLife) * 0.45
        ctx.beginPath()
        ctx.fillStyle = `rgba(120, 113, 108, ${alpha.toFixed(3)})`
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
        nextParticles.push(p)
      }
      dustRef.current = nextParticles
    },
    [params, frictionN, getCratePose, rad]
  )

  const syncCrateDom = useCallback(
    (t: number) => {
      const st = Plane.state(t, params)
      const pose = getCratePose(st.x)
      if (crateRef.current) {
        crateRef.current.setAttribute(
          "transform",
          `translate(${pose.gx.toFixed(2)}, ${pose.gy.toFixed(2)}) rotate(${angleDeg})`
        )
      }
      if (forcesRef.current) {
        forcesRef.current.setAttribute(
          "transform",
          `translate(${pose.gx.toFixed(2)}, ${pose.gy.toFixed(2)})`
        )
      }
    },
    [params, getCratePose, angleDeg]
  )

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    reducedMotionRef.current = mq.matches
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches
    }
    mq.addEventListener("change", onChange)

    const el = containerRef.current
    const io = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries.some((entry) => entry.isIntersecting)
      },
      { threshold: 0.1 }
    )
    if (el) io.observe(el)

    return () => {
      mq.removeEventListener("change", onChange)
      io.disconnect()
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = VIEW_W * dpr
    canvas.height = VIEW_H * dpr
    const ctx = canvas.getContext("2d")
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }, [])

  useEffect(() => {
    simTimeRef.current = 0
    dustRef.current = []
    syncCrateDom(0)
    drawCanvas(0, 0, false)
  }, [angleDeg, surfaceId, syncCrateDom, drawCanvas])

  useEffect(() => {
    if (!running) return
    let rafId = 0
    let lastTs = performance.now()
    let lastUiSync = 0

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000))
      lastTs = now

      if (!inViewRef.current) {
        rafId = requestAnimationFrame(tick)
        return
      }

      if (forces.isStatic) {
        syncCrateDom(0)
        drawCanvas(0, dt, false)
        setRunning(false)
        setReadout({ t: 0, x: 0, v: 0 })
        return
      }

      if (reducedMotionRef.current) {
        simTimeRef.current = tEnd
        syncCrateDom(tEnd)
        drawCanvas(tEnd, dt, false)
        const finalSt = Plane.state(tEnd, params)
        setReadout({ t: finalSt.t, x: finalSt.x, v: finalSt.v })
        setRunning(false)
        return
      }

      simTimeRef.current = Math.min(tEnd, simTimeRef.current + dt)
      const st = Plane.state(simTimeRef.current, params)
      syncCrateDom(simTimeRef.current)
      drawCanvas(simTimeRef.current, dt, true)

      if (now - lastUiSync > 60 || simTimeRef.current >= tEnd) {
        setReadout({ t: st.t, x: st.x, v: st.v })
        lastUiSync = now
      }

      if (simTimeRef.current >= tEnd) {
        setRunning(false)
        return
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [running, forces.isStatic, tEnd, params, syncCrateDom, drawCanvas])

  function handleReset() {
    setRunning(false)
    setLaunched(false)
    simTimeRef.current = 0
    dustRef.current = []
    syncCrateDom(0)
    drawCanvas(0, 0, false)
    setReadout({ t: 0, x: 0, v: 0 })
  }

  function handleLaunchToggle() {
    if (running) {
      setRunning(false)
      return
    }
    setLaunched(true)
    if (simTimeRef.current >= tEnd - 0.01) {
      simTimeRef.current = 0
      dustRef.current = []
    }
    setRunning(true)
  }

  function updateAngleFromPointer(e: PointerEvent<SVGCircleElement>) {
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    const svgY = ((e.clientY - rect.top) / rect.height) * VIEW_H
    const dy = Math.max(20, FLOOR_Y - svgY)
    const clampedSin = Math.max(0.17, Math.min(0.71, dy / PLANE_LEN_PX))
    const deg = (Math.asin(clampedSin) * 180) / Math.PI
    const snapped = Math.max(10, Math.min(45, Math.round(deg / 5) * 5))
    if (snapped !== angleDeg) {
      setRunning(false)
      setLaunched(false)
      setReadout({ t: 0, x: 0, v: 0 })
      setAngleDeg(snapped)
    }
  }

  const startPose = getCratePose(0)
  const pLen = forces.P * FORCE_SCALE
  const rLen = forces.R * FORCE_SCALE
  const fLen = forces.f * FORCE_SCALE
  const pxLen = forces.Px * FORCE_SCALE
  const pyLen = forces.Py * FORCE_SCALE

  const surfaceFill =
    surfaceId === "ice"
      ? "url(#surface-ice)"
      : surfaceId === "wood"
        ? "url(#surface-wood)"
        : "url(#surface-rubber)"

  return (
    <div ref={containerRef} className="flex h-full min-h-0 flex-col gap-2">
      {/* Layered bench stage */}
      <div
        data-testid="plane-lab-stage"
        className="[container-type:size] relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-2xl border border-indigo-200 bg-gradient-to-b from-[#EEF2F9] to-[#F8FAFC] dark:border-slate-700 dark:from-[#0F172A] dark:to-[#1E293B]"
      >
        <div
          className="relative"
          style={{
            width: `min(100cqw, calc(100cqh * ${VIEW_W} / ${VIEW_H}))`,
            height: `min(100cqh, calc(100cqw * ${VIEW_H} / ${VIEW_W}))`,
          }}
        >
          <svg
            ref={svgRef}
            className="stage block h-full w-full touch-none select-none"
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            role="img"
            aria-label="مختبر المستوي المائل: صندوق خشبي فوق مستوٍ قابل للإمالة"
          >
            <defs>
              <linearGradient id="plane-side-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#94A3B8" />
                <stop offset="100%" stopColor="#475569" />
              </linearGradient>
              <linearGradient id="crate-wood" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E6B980" />
                <stop offset="100%" stopColor="#B88248" />
              </linearGradient>
              <linearGradient id="surface-ice" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#E0F2FE" />
                <stop offset="45%" stopColor="#BAE6FD" />
                <stop offset="70%" stopColor="#F0F9FF" />
                <stop offset="100%" stopColor="#7DD3FC" />
              </linearGradient>
              <pattern
                id="surface-wood"
                width="24"
                height="10"
                patternUnits="userSpaceOnUse"
              >
                <rect width="24" height="10" fill="#C7925B" />
                <line
                  x1="0"
                  y1="3"
                  x2="24"
                  y2="3"
                  stroke="#9A6633"
                  strokeWidth="1"
                  opacity="0.55"
                />
                <line
                  x1="0"
                  y1="7"
                  x2="24"
                  y2="8"
                  stroke="#784B20"
                  strokeWidth="0.9"
                  opacity="0.45"
                />
              </pattern>
              <pattern
                id="surface-rubber"
                width="12"
                height="10"
                patternUnits="userSpaceOnUse"
              >
                <rect width="12" height="10" fill="#334155" />
                <circle cx="3" cy="3" r="1.2" fill="#64748B" />
                <circle cx="9" cy="7" r="1.2" fill="#64748B" />
              </pattern>
            </defs>

            {/* Floor & contact shadow */}
            <rect
              x="20"
              y={FLOOR_Y}
              width={VIEW_W - 40}
              height="16"
              rx="3"
              fill="#CBD5E1"
              className="dark:fill-slate-700"
            />
            <ellipse
              cx={(topLeftX + baseRightX) / 2}
              cy={FLOOR_Y + 2}
              rx={PLANE_LEN_PX * 0.48}
              ry="6"
              fill="#0F172A"
              opacity="0.14"
            />

            {/* Wedge body */}
            <polygon
              points={`${topLeftX},${topLeftY} ${baseRightX},${FLOOR_Y} ${topLeftX},${FLOOR_Y}`}
              fill="url(#plane-side-grad)"
              opacity="0.9"
            />
            <polygon
              points={`${topLeftX},${topLeftY} ${baseRightX},${FLOOR_Y} ${topLeftX},${FLOOR_Y}`}
              fill="none"
              stroke="#334155"
              strokeWidth="2"
              strokeLinejoin="round"
            />

            {/* Swappable surface strip + metre ruler */}
            <g
              transform={`translate(${topLeftX}, ${topLeftY}) rotate(${angleDeg})`}
            >
              <rect
                x="0"
                y="-1"
                width={PLANE_LEN_PX}
                height="8"
                rx="2"
                fill={surfaceFill}
                stroke="#1E293B"
                strokeWidth="1"
              />
              {[0, 1, 2, 3, 4].map((m) => (
                <g key={m} transform={`translate(${m * PX_PER_M}, 8)`}>
                  <line
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="8"
                    stroke="#F8FAFC"
                    strokeWidth="1.6"
                  />
                  <text
                    x={m === 0 ? 12 : m === 4 ? -12 : 0}
                    y="21"
                    fill="#F8FAFC"
                    stroke="#1E293B"
                    strokeWidth="3.5"
                    style={{ paintOrder: "stroke" }}
                    fontSize="11"
                    fontWeight="700"
                    textAnchor="middle"
                  >
                    {m}m
                  </text>
                </g>
              ))}
            </g>

            {/* Angle arc */}
            <path
              d={`M ${baseRightX - 44} ${FLOOR_Y} A 44 44 0 0 1 ${baseRightX - Math.cos(rad) * 44} ${FLOOR_Y - Math.sin(rad) * 44}`}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2.4"
            />
            <text
              x={baseRightX - 58}
              y={FLOOR_Y - 10}
              fill="#FDE68A"
              stroke="#1E293B"
              strokeWidth="4"
              style={{ paintOrder: "stroke" }}
              fontSize="13"
              fontWeight="700"
              textAnchor="end"
            >
              α = {angleDeg}°
            </text>

            {/* Draggable top vertex handle */}
            <g>
              <circle
                cx={topLeftX}
                cy={topLeftY}
                r="20"
                fill="transparent"
                className="cursor-ns-resize"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId)
                  draggingAngleRef.current = true
                }}
                onPointerMove={(e) => {
                  if (draggingAngleRef.current) updateAngleFromPointer(e)
                }}
                onPointerUp={(e) => {
                  draggingAngleRef.current = false
                  e.currentTarget.releasePointerCapture(e.pointerId)
                }}
                onPointerCancel={(e) => {
                  draggingAngleRef.current = false
                  e.currentTarget.releasePointerCapture(e.pointerId)
                }}
              />
              <circle
                cx={topLeftX}
                cy={topLeftY}
                r="7.5"
                fill="#F59E0B"
                stroke="#1E293B"
                strokeWidth="2"
                pointerEvents="none"
              />
            </g>

            {/* Wooden crate */}
            <g
              ref={crateRef}
              data-testid="plane-crate"
              transform={`translate(${startPose.gx}, ${startPose.gy}) rotate(${angleDeg})`}
            >
              <rect
                x={-CRATE_W / 2}
                y={-CRATE_H / 2}
                width={CRATE_W}
                height={CRATE_H}
                rx="3"
                fill="url(#crate-wood)"
                stroke="#78350F"
                strokeWidth="1.8"
              />
              <line
                x1={-CRATE_W / 2 + 5}
                y1={-CRATE_H / 2 + 5}
                x2={CRATE_W / 2 - 5}
                y2={CRATE_H / 2 - 5}
                stroke="#92400E"
                strokeWidth="1.4"
                opacity="0.5"
              />
              <line
                x1={CRATE_W / 2 - 5}
                y1={-CRATE_H / 2 + 5}
                x2={-CRATE_W / 2 + 5}
                y2={CRATE_H / 2 - 5}
                stroke="#92400E"
                strokeWidth="1.4"
                opacity="0.5"
              />
              {[
                [-CRATE_W / 2, -CRATE_H / 2],
                [CRATE_W / 2 - 7, -CRATE_H / 2],
                [-CRATE_W / 2, CRATE_H / 2 - 7],
                [CRATE_W / 2 - 7, CRATE_H / 2 - 7],
              ].map(([bx, by], i) => (
                <rect
                  key={i}
                  x={bx}
                  y={by}
                  width="7"
                  height="7"
                  rx="1"
                  fill="#475569"
                />
              ))}
              <circle cx="0" cy="0" r="2.8" fill="#0F172A" />
            </g>

            {/* Scaled force vectors from center G */}
            <g
              ref={forcesRef}
              transform={`translate(${startPose.gx}, ${startPose.gy})`}
            >
              <g transform={`rotate(${angleDeg})`}>
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2={-rLen}
                  stroke="var(--force-r)"
                  strokeWidth="2.8"
                />
                <polygon
                  points={`0,${-rLen - 7} -4.5,${-rLen + 2} 4.5,${-rLen + 2}`}
                  fill="var(--force-r)"
                />
                <text
                  x="11"
                  y={-rLen + 2}
                  fill="var(--force-r)"
                  stroke="#FFFFFF"
                  strokeWidth="4"
                  style={{ paintOrder: "stroke" }}
                  fontSize="13"
                  fontWeight="700"
                >
                  R
                </text>

                {fLen > 1 && (
                  <g>
                    <line
                      x1="0"
                      y1="0"
                      x2={-fLen}
                      y2="0"
                      stroke="var(--force-f)"
                      strokeWidth="2.8"
                    />
                    <polygon
                      points={`${-fLen - 7},0 ${-fLen + 2},-4.5 ${-fLen + 2},4.5`}
                      fill="var(--force-f)"
                    />
                    <text
                      x={-fLen - 5}
                      y="-10"
                      fill="var(--force-f)"
                      stroke="#FFFFFF"
                      strokeWidth="4"
                      style={{ paintOrder: "stroke" }}
                      fontSize="13"
                      fontWeight="700"
                      textAnchor="middle"
                    >
                      f
                    </text>
                  </g>
                )}

                {splitP && (
                  <g data-testid="p-components">
                    <line
                      x1="0"
                      y1="0"
                      x2={pxLen}
                      y2="0"
                      stroke="var(--force-p)"
                      strokeWidth="2.2"
                      strokeDasharray="4 3"
                    />
                    <text
                      x={pxLen + 8}
                      y="5"
                      fill="var(--force-p)"
                      stroke="#FFFFFF"
                      strokeWidth="4"
                      style={{ paintOrder: "stroke" }}
                      fontSize="12"
                      fontWeight="700"
                    >
                      Px
                    </text>
                    <line
                      x1="0"
                      y1="0"
                      x2="0"
                      y2={pyLen}
                      stroke="var(--force-p)"
                      strokeWidth="2.2"
                      strokeDasharray="4 3"
                    />
                    <text
                      x="-10"
                      y={pyLen + 4}
                      fill="var(--force-p)"
                      stroke="#FFFFFF"
                      strokeWidth="4"
                      style={{ paintOrder: "stroke" }}
                      fontSize="12"
                      fontWeight="700"
                      textAnchor="end"
                    >
                      Py
                    </text>
                  </g>
                )}
              </g>

              <g opacity={splitP ? 0.35 : 1}>
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2={pLen}
                  stroke="var(--force-p)"
                  strokeWidth="3"
                />
                <polygon
                  points={`0,${pLen + 7} -4.8,${pLen - 2} 4.8,${pLen - 2}`}
                  fill="var(--force-p)"
                />
                <text
                  x="11"
                  y={pLen + 3}
                  fill="var(--force-p)"
                  stroke="#FFFFFF"
                  strokeWidth="4"
                  style={{ paintOrder: "stroke" }}
                  fontSize="13"
                  fontWeight="700"
                >
                  P
                </text>
              </g>
            </g>

            <text
              x={topLeftX + 12}
              y={FLOOR_Y - 12}
              fill="#F8FAFC"
              fontSize="11"
              fontWeight="700"
              opacity="0.9"
            >
              m = {params.massKg} kg
            </text>
          </svg>

          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          />
        </div>

        {/* Digital readout pill */}
        <div
          dir="ltr"
          className="pointer-events-none absolute start-2 top-2 flex flex-wrap gap-x-2.5 gap-y-0.5 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-bold text-[#0F172A] tabular-nums shadow-sm sm:text-sm dark:bg-slate-900/90 dark:text-slate-100"
        >
          <span>t={formatPlainNumber(readout.t, 2)}s</span>
          <span>x={formatPlainNumber(readout.x, 2)}m</span>
          <span>v={formatPlainNumber(readout.v, 2)}m/s</span>
          <span>a={formatPlainNumber(forces.a, 2)}m/s²</span>
        </div>
      </div>

      {/* Controls bar */}
      <div
        className={cn(
          "flex flex-col gap-2 rounded-2xl border border-indigo-100 bg-white dark:border-slate-700 dark:bg-slate-900",
          compact ? "p-2.5" : "p-3"
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div
            role="radiogroup"
            aria-label="اختر مادة السطح"
            className="flex flex-wrap gap-1.5"
          >
            {PLANE_SURFACES.map((s) => {
              const active = surfaceId === s.id
              return (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setRunning(false)
                    setLaunched(false)
                    setReadout({ t: 0, x: 0, v: 0 })
                    setSurfaceId(s.id)
                  }}
                  className={cn(
                    "inline-flex min-h-9 items-center gap-1 rounded-xl border-2 px-2.5 text-sm font-bold transition-transform active:scale-95 sm:min-h-10 sm:px-3 sm:text-base",
                    active
                      ? "border-[#4338CA] bg-indigo-50 text-[#312E81]"
                      : "border-slate-200 bg-slate-50 text-[#334155]"
                  )}
                >
                  <span>{s.labelAr}</span>
                  <span
                    dir="ltr"
                    className="text-xs font-semibold text-slate-600 tabular-nums sm:text-sm"
                  >
                    ({s.frictionN} N)
                  </span>
                </button>
              )
            })}
          </div>

          <button
            type="button"
            data-testid="split-p-toggle"
            aria-pressed={splitP}
            onClick={() => setSplitP((v) => !v)}
            className={cn(
              "inline-flex min-h-9 items-center gap-1 rounded-xl border-2 px-2.5 text-sm font-bold active:scale-95 sm:min-h-10 sm:px-3 sm:text-base",
              splitP
                ? "border-[#B91C1C] bg-red-50 text-[#991B1B]"
                : "border-slate-200 bg-white text-[#334155]"
            )}
          >
            <SplitSquareHorizontalIcon className="size-4" aria-hidden="true" />
            <span>تحليل P</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="plane-angle-slider"
            className="shrink-0 text-sm font-bold text-[#0F172A] tabular-nums sm:text-base dark:text-slate-100"
          >
            α={angleDeg}°
          </label>
          <input
            id="plane-angle-slider"
            type="range"
            min={10}
            max={45}
            step={5}
            value={angleDeg}
            onChange={(e) => {
              setRunning(false)
              setLaunched(false)
              setReadout({ t: 0, x: 0, v: 0 })
              setAngleDeg(Number(e.target.value))
            }}
            className="h-9 min-w-0 flex-1 accent-[#4338CA]"
          />
          <button
            type="button"
            data-testid="plane-launch-btn"
            onClick={handleLaunchToggle}
            className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-xl border-b-4 border-[#312E81] bg-[#4338CA] px-3.5 text-sm font-bold text-white active:translate-y-[2px] active:border-b-2 sm:min-h-11 sm:px-4 sm:text-base"
          >
            {running ? (
              <PauseIcon className="size-4" aria-hidden="true" />
            ) : (
              <PlayIcon className="size-4 fill-current" aria-hidden="true" />
            )}
            <span>{running ? "إيقاف" : "إطلاق"}</span>
          </button>
          <button
            type="button"
            aria-label="إعادة الضبط"
            onClick={handleReset}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border-2 border-slate-300 bg-white text-[#0F172A] active:scale-95 sm:size-11"
          >
            <RotateCcwIcon className="size-4" aria-hidden="true" />
          </button>
        </div>

        {forces.isStatic && (
          <p
            data-testid="static-status"
            className="text-sm font-semibold text-amber-800 sm:text-base"
          >
            الصندوق ساكن: الاحتكاك الساكن يعادل مركبة الثقل (
            <span dir="ltr">f = {formatPlainNumber(forces.f, 3)} N</span>).
          </p>
        )}
      </div>
    </div>
  )
}
