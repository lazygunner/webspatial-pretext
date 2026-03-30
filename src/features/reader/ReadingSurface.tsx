import { useEffect, useMemo, useRef, useState } from 'react'
import { ARTICLE_PARAGRAPHS } from '../../content/demoArticle'
import { useElementSize } from '../../hooks/useElementSize'
import { clamp } from '../../layout/geometry'
import { layoutArticleAroundObstacle } from '../../layout/flowAroundObstacle'
import { getPreparedParagraph } from '../../layout/pretextCache'
import type { ArticleLayout, Rect } from '../../layout/types'
import { MODEL_BASE_SIZE, ModelViewport } from './ModelViewport'

const BODY_FONT = '400 24px Georgia'
const BODY_LINE_HEIGHT = 38
const PARAGRAPH_GAP = 28
const BODY_PADDING = 20
const OBSTACLE_PADDING_X = 26
const OBSTACLE_PADDING_Y = 18
const INITIAL_MODEL_SCALE = 1.24
const MIN_MODEL_SCALE = 0.88
const MAX_MODEL_SCALE = 1.84
const MAX_PARAGRAPH_REPEATS = 3

type ModelState = {
  anchorX: number
  anchorY: number
  centerX: number
  centerY: number
  scale: number
}

type PreparedParagraph = {
  paragraphIndex: number
  prepared: ReturnType<typeof getPreparedParagraph>
}

function getAxisBounds(halfSize: number, containerSize: number, inset: number) {
  const min = halfSize + inset
  const max = containerSize - halfSize - inset

  if (min > max) {
    const center = containerSize / 2
    return { min: center, max: center }
  }

  return { min, max }
}

function clampModelToViewport(
  model: ModelState,
  width: number,
  height: number,
): ModelState {
  const halfWidth = (MODEL_BASE_SIZE.width * model.scale) / 2
  const halfHeight = (MODEL_BASE_SIZE.height * model.scale) / 2
  const xBounds = getAxisBounds(halfWidth, width, 18)
  const yBounds = getAxisBounds(halfHeight, height, 18)

  return {
    ...model,
    centerX: clamp(model.centerX, xBounds.min, xBounds.max),
    centerY: clamp(model.centerY, yBounds.min, yBounds.max),
  }
}

function buildParagraphSequence(
  paragraphs: PreparedParagraph[],
  count: number,
): PreparedParagraph[] {
  const sequence: PreparedParagraph[] = []

  for (let paragraphIndex = 0; paragraphIndex < count; paragraphIndex++) {
    const paragraph = paragraphs[paragraphIndex % paragraphs.length]!
    sequence.push({
      paragraphIndex,
      prepared: paragraph.prepared,
    })
  }

  return sequence
}

export function ReadingSurface() {
  const bodyRef = useRef<HTMLDivElement>(null)
  const size = useElementSize(bodyRef)
  const [model, setModel] = useState<ModelState | null>(null)
  const innerWidth = Math.max(0, size.width - BODY_PADDING * 2)
  const innerHeight = Math.max(0, size.height - BODY_PADDING * 2)

  useEffect(() => {
    if (innerWidth === 0 || innerHeight === 0) return
    setModel(current => {
      const clamped = clampModelToViewport(
        current ?? {
          anchorX: innerWidth / 2,
          anchorY: Math.min(innerHeight * 0.46, 320),
          centerX: innerWidth / 2,
          centerY: Math.min(innerHeight * 0.46, 320),
          scale: INITIAL_MODEL_SCALE,
        },
        innerWidth,
        innerHeight,
      )

      return current
        ? {
            ...clamped,
            anchorX: clamped.centerX,
            anchorY: clamped.centerY,
          }
        : clamped
    })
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
    if (
      !model ||
      innerWidth === 0 ||
      innerHeight === 0 ||
      preparedParagraphs.length === 0
    ) {
      return { fragments: [], contentHeight: 0 }
    }

    const bounds = {
      x: 0,
      y: 0,
      width: innerWidth,
      height: innerHeight,
    }

    const obstacles = obstacleRect
      ? [
          {
            rect: obstacleRect,
            paddingX: OBSTACLE_PADDING_X,
            paddingY: OBSTACLE_PADDING_Y,
          },
        ]
      : []

    const minimumContentHeight = Math.max(
      BODY_LINE_HEIGHT * 5,
      innerHeight - BODY_LINE_HEIGHT * 1.5,
    )
    const maxParagraphCount =
      preparedParagraphs.length * MAX_PARAGRAPH_REPEATS
    let paragraphCount = 0
    let nextLayout: ArticleLayout = { fragments: [], contentHeight: 0 }

    while (paragraphCount < maxParagraphCount) {
      paragraphCount += 1
      nextLayout = layoutArticleAroundObstacle({
        paragraphs: buildParagraphSequence(preparedParagraphs, paragraphCount),
        bounds,
        lineHeight: BODY_LINE_HEIGHT,
        paragraphGap: PARAGRAPH_GAP,
        obstacles,
      })

      if (nextLayout.contentHeight >= minimumContentHeight) {
        break
      }
    }

    return nextLayout
  }, [innerHeight, innerWidth, model, obstacleRect, preparedParagraphs])

  const handleDragTo = (nextCenterX: number, nextCenterY: number) => {
    setModel(current => {
      if (!current) return current
      const clamped = clampModelToViewport(current, innerWidth, innerHeight)
      const halfWidth = (MODEL_BASE_SIZE.width * clamped.scale) / 2
      const halfHeight = (MODEL_BASE_SIZE.height * clamped.scale) / 2
      const xBounds = getAxisBounds(halfWidth, innerWidth, 18)
      const yBounds = getAxisBounds(halfHeight, innerHeight, 18)

      return {
        ...clamped,
        centerX: clamp(nextCenterX, xBounds.min, xBounds.max),
        centerY: clamp(nextCenterY, yBounds.min, yBounds.max),
      }
    })
  }

  const handleScaleChange = (nextScale: number) => {
    setModel(current => {
      if (!current) return current
      return clampModelToViewport(
        {
          ...current,
          scale: clamp(nextScale, MIN_MODEL_SCALE, MAX_MODEL_SCALE),
        },
        innerWidth,
        innerHeight,
      )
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
              anchorX: model.anchorX + BODY_PADDING,
              anchorY: model.anchorY + BODY_PADDING,
              centerX: model.centerX + BODY_PADDING,
              centerY: model.centerY + BODY_PADDING,
              scale: model.scale,
            }}
            onDragTo={(nextCenterX, nextCenterY) =>
              handleDragTo(
                nextCenterX - BODY_PADDING,
                nextCenterY - BODY_PADDING,
              )
            }
            onScaleChange={handleScaleChange}
          />
        ) : null}
      </div>

      <div className="reading-surface__footer">
        <span>Drag the model to move it across the reading plane.</span>
        <span>Only the model supports pinch scaling. The page stays fixed.</span>
      </div>
    </div>
  )
}
