/**
 * Pure camera transform math for OrbitLab viewport.
 * Camera state is strictly visual and NEVER alters physics configuration or telemetry.
 */

export interface OrbitCameraState {
  zoom: number
  /** Logical SVG viewport pixels */
  panX: number
  panY: number
  mode: "auto-fit" | "manual"
}

export interface ViewportSize {
  width: number
  height: number
}

export interface OrbitViewportTransform {
  basePxPerM: number
  zoom: number
  panX: number
  panY: number
  centerX: number
  centerY: number
}

export interface WorldPoint {
  x: number
  y: number
}

export interface ScreenPoint {
  x: number
  y: number
}

export interface WorldBounds {
  minX: number
  maxX: number
  minY: number
  maxY: number
}

export const MIN_CAMERA_ZOOM = 0.5
export const MAX_CAMERA_ZOOM = 8

export const DEFAULT_CAMERA_STATE: OrbitCameraState = {
  zoom: 1,
  panX: 0,
  panY: 0,
  mode: "auto-fit",
}

export function buildViewportTransform(
  basePxPerM: number,
  camera: OrbitCameraState,
  viewport: ViewportSize,
  baseCenterYOffset = 0
): OrbitViewportTransform {
  return {
    basePxPerM,
    zoom: camera.zoom,
    panX: camera.panX,
    panY: camera.panY,
    centerX: viewport.width / 2,
    centerY: viewport.height / 2 + baseCenterYOffset,
  }
}

export function worldToScreen(
  world: WorldPoint,
  t: OrbitViewportTransform
): ScreenPoint {
  const s = t.basePxPerM * t.zoom
  return {
    x: t.centerX + t.panX + world.x * s,
    y: t.centerY + t.panY - world.y * s,
  }
}

export function screenToWorld(
  screen: ScreenPoint,
  t: OrbitViewportTransform
): WorldPoint {
  const s = t.basePxPerM * t.zoom
  if (s <= 0) return { x: 0, y: 0 }
  return {
    x: (screen.x - t.centerX - t.panX) / s,
    y: (t.centerY + t.panY - screen.y) / s,
  }
}

export function clampZoom(zoom: number, min = MIN_CAMERA_ZOOM, max = MAX_CAMERA_ZOOM): number {
  if (!Number.isFinite(zoom)) return 1
  return Math.max(min, Math.min(max, zoom))
}

/**
 * Zooms while keeping the world point under `pointer` fixed on screen.
 */
export function zoomAtPointer(
  camera: OrbitCameraState,
  pointer: ScreenPoint,
  nextZoomRaw: number,
  basePxPerM: number,
  viewport: ViewportSize,
  baseCenterYOffset = 0
): OrbitCameraState {
  const nextZoom = clampZoom(nextZoomRaw)
  const prevT = buildViewportTransform(basePxPerM, camera, viewport, baseCenterYOffset)
  const worldUnder = screenToWorld(pointer, prevT)
  const nextT = buildViewportTransform(
    basePxPerM,
    { ...camera, zoom: nextZoom },
    viewport,
    baseCenterYOffset
  )
  const sx = nextT.centerX + worldUnder.x * basePxPerM * nextZoom
  const sy = nextT.centerY - worldUnder.y * basePxPerM * nextZoom
  return {
    zoom: nextZoom,
    panX: pointer.x - sx,
    panY: pointer.y - sy,
    mode: "manual",
  }
}

export function panBy(
  camera: OrbitCameraState,
  deltaX: number,
  deltaY: number
): OrbitCameraState {
  return {
    zoom: camera.zoom,
    panX: camera.panX + deltaX,
    panY: camera.panY + deltaY,
    mode: "manual",
  }
}

export function clampCamera(
  camera: OrbitCameraState,
  viewport: ViewportSize
): OrbitCameraState {
  const maxPanX = viewport.width * 2.5 * camera.zoom
  const maxPanY = viewport.height * 2.5 * camera.zoom
  return {
    ...camera,
    zoom: clampZoom(camera.zoom),
    panX: Math.max(-maxPanX, Math.min(maxPanX, Number.isFinite(camera.panX) ? camera.panX : 0)),
    panY: Math.max(-maxPanY, Math.min(maxPanY, Number.isFinite(camera.panY) ? camera.panY : 0)),
  }
}

/**
 * Computes a camera state (zoom + pan) that fits `bounds` cleanly inside `viewport`
 * with `paddingPx` margin on each side.
 */
export function fitBounds(
  bounds: WorldBounds,
  basePxPerM: number,
  viewport: ViewportSize,
  paddingPx = 28,
  baseCenterYOffset = 0,
  minZoom = MIN_CAMERA_ZOOM,
  maxZoom = MAX_CAMERA_ZOOM
): OrbitCameraState {
  const worldW = Math.max(1, bounds.maxX - bounds.minX)
  const worldH = Math.max(1, bounds.maxY - bounds.minY)
  const availW = Math.max(60, viewport.width - paddingPx * 2)
  const availH = Math.max(60, viewport.height - paddingPx * 2)

  const zoomX = availW / (worldW * basePxPerM)
  const zoomY = availH / (worldH * basePxPerM)
  const zoom = clampZoom(Math.min(zoomX, zoomY), minZoom, maxZoom)

  const midX = (bounds.minX + bounds.maxX) / 2
  const midY = (bounds.minY + bounds.maxY) / 2
  const centerX = viewport.width / 2
  const centerY = viewport.height / 2 + baseCenterYOffset

  const panX = viewport.width / 2 - (centerX + midX * basePxPerM * zoom)
  const panY = viewport.height / 2 - (centerY - midY * basePxPerM * zoom)

  return {
    zoom,
    panX,
    panY,
    mode: "auto-fit",
  }
}
