export type Point = {
  x: number
  y: number
}

export type Size = {
  width: number
  height: number
}

export type Rect = Point & Size

export type Interval = {
  left: number
  right: number
}

export type Obstacle = {
  rects: Rect[]
  paddingX: number
  paddingY: number
}

export type PositionedFragment = {
  key: string
  paragraphIndex: number
  x: number
  y: number
  width: number
  text: string
}

export type ArticleLayout = {
  fragments: PositionedFragment[]
  contentHeight: number
}
