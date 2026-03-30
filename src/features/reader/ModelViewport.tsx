import { useRef, type CSSProperties } from 'react'
import {
  Model,
  type ModelSpatialDragEvent,
  type ModelSpatialDragStartEvent,
  type ModelSpatialMagnifyEvent,
  type ModelSpatialMagnifyEndEvent,
} from '@webspatial/react-sdk'

const MODEL_SRC = 'models/Speedy.usdz'
const MODEL_WIDTH = 320
const MODEL_HEIGHT = 216

type ModelState = {
  centerX: number
  centerY: number
  scale: number
}

type ModelViewportProps = {
  model: ModelState
  onDragBy: (deltaX: number, deltaY: number) => void
  onScaleChange: (nextScale: number) => void
}

export function ModelViewport({
  model,
  onDragBy,
  onScaleChange,
}: ModelViewportProps) {
  const lastTranslationRef = useRef({ x: 0, y: 0, z: 0 })
  const magnifyStartScaleRef = useRef<number | null>(null)

  const handleDragStart = (_event: ModelSpatialDragStartEvent) => {
    lastTranslationRef.current = { x: 0, y: 0, z: 0 }
  }

  const handleDrag = (event: ModelSpatialDragEvent) => {
    const current = event.detail.translation3D
    const deltaX = current.x - lastTranslationRef.current.x
    const deltaY = current.y - lastTranslationRef.current.y
    lastTranslationRef.current = current
    onDragBy(deltaX, deltaY)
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
    left: `${model.centerX - MODEL_WIDTH / 2}px`,
    top: `${model.centerY - MODEL_HEIGHT / 2}px`,
    transform: `scale(${model.scale})`,
    transformOrigin: 'center center',
    '--xr-back': '48px' as never,
  }

  return (
    <Model
      enable-xr
      src={MODEL_SRC}
      onSpatialDragStart={handleDragStart}
      onSpatialDrag={handleDrag}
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
