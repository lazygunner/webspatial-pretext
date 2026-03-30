import { useEffect, useMemo, useRef, useState } from 'react'
import { ARTICLE_PARAGRAPHS } from '../../content/demoArticle'
import { useElementSize } from '../../hooks/useElementSize'
import { clamp } from '../../layout/geometry'
import { layoutArticleAroundObstacle } from '../../layout/flowAroundObstacle'
import { getPreparedParagraph } from '../../layout/pretextCache'
import type { Rect } from '../../layout/types'
import { MODEL_BASE_SIZE, ModelViewport } from './ModelViewport'

const BODY_FONT = '400 22px Georgia'
const BODY_LINE_HEIGHT = 34
const PARAGRAPH_GAP = 24
const BODY_PADDING = 24
const OBSTACLE_PADDING_X = 22
const OBSTACLE_PADDING_Y = 16

type ModelState = {
  centerX: number
  centerY: number
  scale: number
}

export function ReadingSurface() {
  const bodyRef = useRef<HTMLDivElement>(null)
  const size = useElementSize(bodyRef)
  const [model, setModel] = useState<ModelState | null>(null)
  const innerWidth = Math.max(0, size.width - BODY_PADDING * 2)
  const innerHeight = Math.max(0, size.height - BODY_PADDING * 2)

  useEffect(() => {
    if (innerWidth === 0 || innerHeight === 0) return
    setModel(current =>
      current ?? {
        centerX: innerWidth / 2,
        centerY: Math.min(innerHeight * 0.42, 270),
        scale: 1,
      },
    )
  }, [innerHeight, innerWidth])

  const preparedParagraphs = useMemo(
    () =>
      ARTICLE_PARAGRAPHS.map((text, paragraphIndex) => ({
        paragraphIndex,
        prepared: getPreparedParagraph(text, BODY_FONT),
      })),
    [],
  )

  const obstacleRect = useMemo<Rect | null>(() => {
    if (!model) return null
    return {
      x: model.centerX - (MODEL_BASE_SIZE.width * model.scale) / 2,
      y: model.centerY - (MODEL_BASE_SIZE.height * model.scale) / 2,
      width: MODEL_BASE_SIZE.width * model.scale,
      height: MODEL_BASE_SIZE.height * model.scale,
    }
  }, [model])

  const layout = useMemo(() => {
    if (!model || innerWidth === 0 || innerHeight === 0) {
      return { fragments: [], contentHeight: 0 }
    }

    const bounds = {
      x: 0,
      y: 0,
      width: innerWidth,
      height: innerHeight,
    }

    return layoutArticleAroundObstacle({
      paragraphs: preparedParagraphs,
      bounds,
      lineHeight: BODY_LINE_HEIGHT,
      paragraphGap: PARAGRAPH_GAP,
      obstacles: obstacleRect
        ? [
            {
              rect: obstacleRect,
              paddingX: OBSTACLE_PADDING_X,
              paddingY: OBSTACLE_PADDING_Y,
            },
          ]
        : [],
    })
  }, [innerHeight, innerWidth, model, obstacleRect, preparedParagraphs])

  const handleDragBy = (deltaX: number, deltaY: number) => {
    setModel(current => {
      if (!current) return current
      const minX = 120
      const minY = 120
      const maxX = Math.max(minX, innerWidth - 120)
      const maxY = Math.max(minY, innerHeight - 120)

      return {
        ...current,
        centerX: clamp(current.centerX + deltaX, minX, maxX),
        centerY: clamp(current.centerY + deltaY, minY, maxY),
      }
    })
  }

  const handleScaleChange = (nextScale: number) => {
    setModel(current => {
      if (!current) return current
      return {
        ...current,
        scale: clamp(nextScale, 0.72, 1.6),
      }
    })
  }

  return (
    <div className="reading-surface">
      <div className="reading-surface__body" ref={bodyRef}>
        {layout.fragments.map(fragment => (
          <span
            className="reading-line"
            key={fragment.key}
            style={{
              left: `${fragment.x + BODY_PADDING}px`,
              top: `${fragment.y + BODY_PADDING}px`,
              width: `${fragment.width}px`,
            }}
          >
            {fragment.text}
          </span>
        ))}

        {obstacleRect ? (
          <div
            className="reading-surface__shadow"
            aria-hidden="true"
            style={{
              left: `${obstacleRect.x + BODY_PADDING}px`,
              top: `${obstacleRect.y + BODY_PADDING}px`,
              width: `${obstacleRect.width}px`,
              height: `${obstacleRect.height}px`,
            }}
          />
        ) : null}

        {model ? (
          <ModelViewport
            model={{
              centerX: model.centerX + BODY_PADDING,
              centerY: model.centerY + BODY_PADDING,
              scale: model.scale,
            }}
            onDragBy={handleDragBy}
            onScaleChange={handleScaleChange}
          />
        ) : null}
      </div>

      <div className="reading-surface__footer">
        <span>Drag the model to move it across the reading plane.</span>
        <span>Pinch to scale the obstacle and force a fresh reflow.</span>
      </div>
    </div>
  )
}
