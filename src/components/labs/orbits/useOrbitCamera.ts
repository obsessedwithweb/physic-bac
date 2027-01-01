import {
  useCallback,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  type WheelEvent as ReactWheelEvent,
} from "react"

import {
  clampCamera,
  DEFAULT_CAMERA_STATE,
  fitBounds,
  panBy,
  zoomAtPointer,
  type OrbitCameraState,
  type ViewportSize,
  type WorldBounds,
} from "@/components/labs/orbits/OrbitCamera"
import type { OrbitPointerMode } from "@/components/labs/orbits/orbit-lab-types"

interface UseOrbitCameraOptions {
  svgRef: RefObject<SVGSVGElement | null>
  viewport: ViewportSize
  basePxPerM: number
  baseCenterYOffset?: number
}

interface ActivePointer {
  x: number
  y: number
}

/**
 * Manages strictly visual camera navigation (zoom, pan, pinch, fit, reset).
 * Keeps pointer interaction mode explicit so panning, pinching, and dragging
 * the pre-launch velocity vector never collide.
 */
export function useOrbitCamera({
  svgRef,
  viewport,
  basePxPerM,
  baseCenterYOffset = 6,
}: UseOrbitCameraOptions) {
  const [camera, setCamera] = useState<OrbitCameraState>(DEFAULT_CAMERA_STATE)
  const [panToolEnabled, setPanToolEnabled] = useState<boolean>(false)
  const [pointerMode, setPointerMode] = useState<OrbitPointerMode>("idle")

  const pointersRef = useRef<Map<number, ActivePointer>>(new Map())
  const panOriginRef = useRef<{ x: number; y: number; cam: OrbitCameraState } | null>(null)
  const pinchOriginRef = useRef<{
    dist: number
    midX: number
    midY: number
    cam: OrbitCameraState
  } | null>(null)
  const pointerModeRef = useRef<OrbitPointerMode>("idle")

  const setMode = useCallback((next: OrbitPointerMode) => {
    pointerModeRef.current = next
    setPointerMode(next)
  }, [])

  const clientToSvg = useCallback(
    (clientX: number, clientY: number) => {
      const svg = svgRef.current
      if (!svg) return { x: viewport.width / 2, y: viewport.height / 2 }
      const rect = svg.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) {
        return { x: viewport.width / 2, y: viewport.height / 2 }
      }
      return {
        x: ((clientX - rect.left) / rect.width) * viewport.width,
        y: ((clientY - rect.top) / rect.height) * viewport.height,
      }
    },
    [svgRef, viewport.width, viewport.height]
  )

  const zoomBy = useCallback(
    (factor: number) => {
      setCamera((prev) =>
        clampCamera(
          zoomAtPointer(
            prev,
            { x: viewport.width / 2, y: viewport.height / 2 + baseCenterYOffset },
            prev.zoom * factor,
            basePxPerM,
            viewport,
            baseCenterYOffset
          ),
          viewport
        )
      )
    },
    [basePxPerM, viewport, baseCenterYOffset]
  )

  const setZoomPreset = useCallback(
    (nextZoom: number) => {
      setCamera((prev) =>
        clampCamera(
          zoomAtPointer(
            prev,
            { x: viewport.width / 2, y: viewport.height / 2 + baseCenterYOffset },
            nextZoom,
            basePxPerM,
            viewport,
            baseCenterYOffset
          ),
          viewport
        )
      )
    },
    [basePxPerM, viewport, baseCenterYOffset]
  )

  const resetCamera = useCallback(() => {
    setCamera(DEFAULT_CAMERA_STATE)
  }, [])

  const fitToWorldBounds = useCallback(
    (bounds: WorldBounds, paddingPx = 30) => {
      setCamera(
        clampCamera(
          fitBounds(bounds, basePxPerM, viewport, paddingPx, baseCenterYOffset),
          viewport
        )
      )
    },
    [basePxPerM, viewport, baseCenterYOffset]
  )

  const nudgePan = useCallback(
    (dx: number, dy: number) => {
      setCamera((prev) => clampCamera(panBy(prev, dx, dy), viewport))
    },
    [viewport]
  )

  const handleWheel = useCallback(
    (e: ReactWheelEvent<SVGSVGElement>) => {
      // Allow zoom only on wheel inside viewport
      e.preventDefault()
      const pt = clientToSvg(e.clientX, e.clientY)
      const scaleFactor = e.deltaY < 0 ? 1.15 : 1 / 1.15
      setCamera((prev) =>
        clampCamera(
          zoomAtPointer(
            prev,
            pt,
            prev.zoom * scaleFactor,
            basePxPerM,
            viewport,
            baseCenterYOffset
          ),
          viewport
        )
      )
    },
    [clientToSvg, basePxPerM, viewport, baseCenterYOffset]
  )

  const handleViewportPointerDown = useCallback(
    (e: ReactPointerEvent<SVGSVGElement>) => {
      if (pointerModeRef.current === "launch-vector") return
      const pt = clientToSvg(e.clientX, e.clientY)
      pointersRef.current.set(e.pointerId, pt)

      if (pointersRef.current.size === 2) {
        const vals = Array.from(pointersRef.current.values())
        const dist = Math.max(12, Math.hypot(vals[1].x - vals[0].x, vals[1].y - vals[0].y))
        const midX = (vals[0].x + vals[1].x) / 2
        const midY = (vals[0].y + vals[1].y) / 2
        pinchOriginRef.current = { dist, midX, midY, cam: camera }
        panOriginRef.current = null
        setMode("pinch")
        e.currentTarget.setPointerCapture(e.pointerId)
        return
      }

      if (pointersRef.current.size === 1 && panToolEnabled) {
        panOriginRef.current = { x: pt.x, y: pt.y, cam: camera }
        setMode("pan")
        e.currentTarget.setPointerCapture(e.pointerId)
      }
    },
    [camera, clientToSvg, panToolEnabled, setMode]
  )

  const handleViewportPointerMove = useCallback(
    (e: ReactPointerEvent<SVGSVGElement>) => {
      if (!pointersRef.current.has(e.pointerId)) return
      const pt = clientToSvg(e.clientX, e.clientY)
      pointersRef.current.set(e.pointerId, pt)

      if (pointerModeRef.current === "pinch" && pointersRef.current.size >= 2) {
        const origin = pinchOriginRef.current
        if (!origin) return
        const vals = Array.from(pointersRef.current.values())
        const dist = Math.max(12, Math.hypot(vals[1].x - vals[0].x, vals[1].y - vals[0].y))
        const ratio = dist / origin.dist
        const midX = (vals[0].x + vals[1].x) / 2
        const midY = (vals[0].y + vals[1].y) / 2
        const zoomed = zoomAtPointer(
          origin.cam,
          { x: origin.midX, y: origin.midY },
          origin.cam.zoom * ratio,
          basePxPerM,
          viewport,
          baseCenterYOffset
        )
        setCamera(
          clampCamera(
            panBy(zoomed, midX - origin.midX, midY - origin.midY),
            viewport
          )
        )
        return
      }

      if (pointerModeRef.current === "pan" && panOriginRef.current) {
        const dx = pt.x - panOriginRef.current.x
        const dy = pt.y - panOriginRef.current.y
        setCamera(clampCamera(panBy(panOriginRef.current.cam, dx, dy), viewport))
      }
    },
    [clientToSvg, basePxPerM, viewport, baseCenterYOffset]
  )

  const endPointer = useCallback(
    (e: ReactPointerEvent<SVGSVGElement>) => {
      pointersRef.current.delete(e.pointerId)
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
      if (pointersRef.current.size < 2) {
        pinchOriginRef.current = null
      }
      if (pointersRef.current.size === 0) {
        panOriginRef.current = null
        if (pointerModeRef.current === "pan" || pointerModeRef.current === "pinch") {
          setMode("idle")
        }
      }
    },
    [setMode]
  )

  const beginLaunchVectorDrag = useCallback(() => {
    setMode("launch-vector")
  }, [setMode])

  const endLaunchVectorDrag = useCallback(() => {
    if (pointerModeRef.current === "launch-vector") setMode("idle")
  }, [setMode])

  return {
    camera,
    setCamera,
    panToolEnabled,
    setPanToolEnabled,
    pointerMode,
    clientToSvg,
    zoomBy,
    setZoomPreset,
    resetCamera,
    fitToWorldBounds,
    nudgePan,
    handleWheel,
    handleViewportPointerDown,
    handleViewportPointerMove,
    handleViewportPointerUp: endPointer,
    handleViewportPointerCancel: endPointer,
    beginLaunchVectorDrag,
    endLaunchVectorDrag,
  }
}
