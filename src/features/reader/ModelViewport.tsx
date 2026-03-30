import { useEffect, useRef, type CSSProperties } from 'react'
import {
  Model,
  type ModelRef,
  type ModelSpatialDragEvent,
  type ModelSpatialDragEndEvent,
  type ModelSpatialDragStartEvent,
  type ModelSpatialMagnifyEvent,
  type ModelSpatialMagnifyEndEvent,
  type ModelSpatialRotateEndEvent,
  type ModelSpatialRotateEvent,
} from '@webspatial/react-sdk'

const MODEL_SRC = 'models/Speedy.usdz'
const MODEL_WIDTH = 320
const MODEL_HEIGHT = 216
const MODEL_DEPTH = 120
const MODEL_Z_RECESS_REFERENCE_SCALE = 1.24

function getModelScaleRecessZ(scale: number) {
  const extraDepth =
    MODEL_DEPTH * Math.max(0, scale - MODEL_Z_RECESS_REFERENCE_SCALE)
  return -(extraDepth / 2)
}

function normalizeQuaternion(quaternion: {
  x: number
  y: number
  z: number
  w: number
}) {
  const { x, y, z, w } = quaternion
  const magnitude = Math.sqrt(x * x + y * y + z * z + w * w)
  if (magnitude < 1e-9) {
    return { x: 0, y: 0, z: 0, w: 1 }
  }
  return {
    x: x / magnitude,
    y: y / magnitude,
    z: z / magnitude,
    w: w / magnitude,
  }
}

function quaternionToConstrainedYDegrees(quaternion: {
  x: number
  y: number
  z: number
  w: number
}) {
  const normalized = normalizeQuaternion(quaternion)
  return (2 * Math.atan2(normalized.y, normalized.w) * 180) / Math.PI
}

type ModelState = {
  anchorX: number
  anchorY: number
  centerX: number
  centerY: number
  scale: number
}

type ModelViewportProps = {
  model: ModelState
  onDragTo: (nextCenterX: number, nextCenterY: number) => void
  onScaleChange: (nextScale: number) => void
}

export function ModelViewport({
  model,
  onDragTo,
  onScaleChange,
}: ModelViewportProps) {
  const modelRef = useRef<ModelRef | null>(null)
  const dragOriginRef = useRef<ModelState | null>(null)
  const magnifyStartScaleRef = useRef<number | null>(null)
  const rotationYDegRef = useRef(0)
  const rotateStartYDegRef = useRef<number | null>(null)

  useEffect(() => {
    if (!modelRef.current) return
    const recessZ = getModelScaleRecessZ(model.scale)
    modelRef.current.entityTransform = new DOMMatrix()
      .translateSelf(
        model.centerX - model.anchorX,
        model.centerY - model.anchorY,
        recessZ,
      )
      .rotateAxisAngleSelf(0, 1, 0, rotationYDegRef.current)
      // Keep magnify as a true 3D model scale so Z grows with X/Y, then
      // retreat the model by half of the added thickness to protect the front.
      .scaleSelf(model.scale, model.scale, model.scale)
  }, [model.anchorX, model.anchorY, model.centerX, model.centerY, model.scale])

  const handleDragStart = (_event: ModelSpatialDragStartEvent) => {
    dragOriginRef.current = model
  }

  const handleDrag = (event: ModelSpatialDragEvent) => {
    const dragOrigin = dragOriginRef.current ?? model
    const current = event.detail.translation3D
    onDragTo(dragOrigin.centerX + current.x, dragOrigin.centerY + current.y)
  }

  const handleDragEnd = (_event: ModelSpatialDragEndEvent) => {
    dragOriginRef.current = null
  }

  const handleMagnify = (event: ModelSpatialMagnifyEvent) => {
    if (magnifyStartScaleRef.current === null) {
      magnifyStartScaleRef.current = model.scale
    }
    onScaleChange(magnifyStartScaleRef.current * event.magnification)
  }

  const handleMagnifyEnd = (_event: ModelSpatialMagnifyEndEvent) => {
    magnifyStartScaleRef.current = null
  }

  const handleRotate = (event: ModelSpatialRotateEvent) => {
    if (rotateStartYDegRef.current === null) {
      rotateStartYDegRef.current = rotationYDegRef.current
    }

    rotationYDegRef.current =
      rotateStartYDegRef.current +
      quaternionToConstrainedYDegrees(event.quaternion)

    if (!modelRef.current) return
    const recessZ = getModelScaleRecessZ(model.scale)
    modelRef.current.entityTransform = new DOMMatrix()
      .translateSelf(
        model.centerX - model.anchorX,
        model.centerY - model.anchorY,
        recessZ,
      )
      .rotateAxisAngleSelf(0, 1, 0, rotationYDegRef.current)
      .scaleSelf(model.scale, model.scale, model.scale)
  }

  const handleRotateEnd = (_event: ModelSpatialRotateEndEvent) => {
    rotateStartYDegRef.current = null
  }

  const style: CSSProperties = {
    width: `${MODEL_WIDTH}px`,
    height: `${MODEL_HEIGHT}px`,
    position: 'absolute',
    left: `${model.anchorX - MODEL_WIDTH / 2}px`,
    top: `${model.anchorY - MODEL_HEIGHT / 2}px`,
    touchAction: 'none',
    '--xr-depth': `${MODEL_DEPTH * model.scale}px` as never,
    '--xr-back': '48px' as never,
  }

  return (
    <Model
      ref={modelRef}
      className="reader-model"
      enable-xr
      src={MODEL_SRC}
      onSpatialDragStart={handleDragStart}
      onSpatialDrag={handleDrag}
      onSpatialDragEnd={handleDragEnd}
      onSpatialRotate={handleRotate}
      onSpatialRotateEnd={handleRotateEnd}
      onSpatialMagnify={handleMagnify}
      onSpatialMagnifyEnd={handleMagnifyEnd}
      spatialEventOptions={{ constrainedToAxis: [0, 1, 0] }}
      style={style}
    />
  )
}

export const MODEL_BASE_SIZE = {
  width: MODEL_WIDTH,
  height: MODEL_HEIGHT,
  depth: MODEL_DEPTH,
} as const
