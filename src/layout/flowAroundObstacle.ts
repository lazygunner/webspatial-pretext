import {
  layoutNextLine,
  type LayoutCursor,
  type PreparedTextWithSegments,
} from '@chenglou/pretext'
import { carveTextLineSlots, getRectIntervalsForBand } from './geometry'
import type {
  ArticleLayout,
  Interval,
  Obstacle,
  PositionedFragment,
  Rect,
} from './types'

const LINE_START_CURSOR: LayoutCursor = { segmentIndex: 0, graphemeIndex: 0 }

type ParagraphInput = {
  paragraphIndex: number
  prepared: PreparedTextWithSegments
}

type LayoutArticleParams = {
  paragraphs: ParagraphInput[]
  bounds: Rect
  lineHeight: number
  paragraphGap: number
  obstacles: Obstacle[]
}

export function layoutArticleAroundObstacle({
  paragraphs,
  bounds,
  lineHeight,
  paragraphGap,
  obstacles,
}: LayoutArticleParams): ArticleLayout {
  const fragments: PositionedFragment[] = []
  let lineTop = bounds.y

  for (let paragraphIndex = 0; paragraphIndex < paragraphs.length; paragraphIndex++) {
    const paragraph = paragraphs[paragraphIndex]!
    let cursor: LayoutCursor = LINE_START_CURSOR
    let paragraphFinished = false

    while (!paragraphFinished) {
      const bandTop = lineTop
      const bandBottom = lineTop + lineHeight
      const blocked: Interval[] = []

      for (let obstacleIndex = 0; obstacleIndex < obstacles.length; obstacleIndex++) {
        const obstacle = obstacles[obstacleIndex]!
        const intervals = getRectIntervalsForBand(
          [obstacle.rect],
          bandTop,
          bandBottom,
          obstacle.paddingX,
          obstacle.paddingY,
        )
        for (let intervalIndex = 0; intervalIndex < intervals.length; intervalIndex++) {
          blocked.push(intervals[intervalIndex]!)
        }
      }

      const slots = carveTextLineSlots(
        { left: bounds.x, right: bounds.x + bounds.width },
        blocked,
      ).sort((a, b) => a.left - b.left)

      if (slots.length === 0) {
        lineTop += lineHeight
        continue
      }

      let emittedOnRow = 0
      for (let slotIndex = 0; slotIndex < slots.length; slotIndex++) {
        const slot = slots[slotIndex]!
        const width = slot.right - slot.left
        const line = layoutNextLine(paragraph.prepared, cursor, width)
        if (line === null) {
          paragraphFinished = true
          break
        }

        fragments.push({
          key: `${paragraph.paragraphIndex}-${lineTop}-${slotIndex}-${cursor.segmentIndex}-${cursor.graphemeIndex}`,
          paragraphIndex: paragraph.paragraphIndex,
          x: Math.round(slot.left - bounds.x),
          y: Math.round(lineTop - bounds.y),
          width: line.width,
          text: line.text,
        })
        cursor = line.end
        emittedOnRow++
      }

      if (paragraphFinished && emittedOnRow === 0) break
      lineTop += lineHeight
    }

    lineTop += paragraphGap
  }

  return {
    fragments,
    contentHeight: Math.max(0, lineTop - bounds.y),
  }
}
