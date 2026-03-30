import { useEffect, useRef, type CSSProperties } from 'react'
import {
  Model,
  type ModelRef,
  type ModelSpatialDragEvent,
  type ModelSpatialDragEndEvent,
  type ModelSpatialDragStartEvent,
  type ModelSpatialMagnifyEvent,
  type ModelSpatialMagnifyEndEvent,
} from '@webspatial/react-sdk'

const MODEL_SRC = 'models/Speedy.usdz'
const MODEL_WIDTH = 320
const MODEL_HEIGHT = 216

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

  useEffect(() => {
    if (!modelRef.current) return
    modelRef.current.entityTransform = new DOMMatrix().translateSelf(
      model.centerX - model.anchorX,
      model.centerY - model.anchorY,
      0,
    )
  }, [model.anchorX, model.anchorY, model.centerX, model.centerY])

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

  const style: CSSProperties = {
    width: `${MODEL_WIDTH}px`,
    height: `${MODEL_HEIGHT}px`,
    position: 'absolute',
    left: `${model.anchorX - MODEL_WIDTH / 2}px`,
    top: `${model.anchorY - MODEL_HEIGHT / 2}px`,
    transform: `scale(${model.scale})`,
    transformOrigin: 'center center',
    touchAction: 'none',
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
      onSpatialMagnify={handleMagnify}
      onSpatialMagnifyEnd={handleMagnifyEnd}
      style={style}
    />
  )
}

export const MODEL_BASE_SIZE = {
  width: MODEL_WIDTH,
  height: MODEL_HEIGHT,
} as const
