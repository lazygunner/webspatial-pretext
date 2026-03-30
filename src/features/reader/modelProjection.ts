import type { Rect } from '../../layout/types'

type ProjectionStop = {
  y: number
  left: number
  right: number
}

// Hand-authored front projection profile for the Speedy model.
// The layout engine only needs horizontal occupancy per text band, so a
// banded silhouette is both cheaper and tighter than one large bounding box.
const MODEL_PROJECTION_PROFILE: readonly ProjectionStop[] = [
  { y: 0, left: 0.28, right: 0.72 },
  { y: 0.1, left: 0.2, right: 0.8 },
  { y: 0.2, left: 0.12, right: 0.88 },
  { y: 0.34, left: 0.06, right: 0.94 },
  { y: 0.5, left: 0.03, right: 0.97 },
  { y: 0.66, left: 0.05, right: 0.95 },
  { y: 0.82, left: 0.1, right: 0.9 },
  { y: 0.94, left: 0.18, right: 0.82 },
  { y: 1, left: 0.26, right: 0.74 },
] as const

function toAbsoluteX(bounds: Rect, normalizedX: number) {
  return bounds.x + bounds.width * normalizedX
}

function toAbsoluteY(bounds: Rect, normalizedY: number) {
  return bounds.y + bounds.height * normalizedY
}

export function buildModelProjectionRects(bounds: Rect): Rect[] {
  const rects: Rect[] = []

  for (let index = 0; index < MODEL_PROJECTION_PROFILE.length - 1; index++) {
    const start = MODEL_PROJECTION_PROFILE[index]!
    const end = MODEL_PROJECTION_PROFILE[index + 1]!

    const top = toAbsoluteY(bounds, start.y)
    const bottom = toAbsoluteY(bounds, end.y)
    const left = toAbsoluteX(bounds, Math.min(start.left, end.left))
    const right = toAbsoluteX(bounds, Math.max(start.right, end.right))

    rects.push({
      x: left,
      y: top,
      width: Math.max(0, right - left),
      height: Math.max(0, bottom - top),
    })
  }

  return rects.filter(rect => rect.width > 0 && rect.height > 0)
}

export const MODEL_PROJECTION_CLIP_PATH = `polygon(${[
  ...MODEL_PROJECTION_PROFILE.map(
    point => `${point.left * 100}% ${point.y * 100}%`,
  ),
  ...[...MODEL_PROJECTION_PROFILE]
    .reverse()
    .map(point => `${point.right * 100}% ${point.y * 100}%`),
].join(', ')})`
