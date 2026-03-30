import { RefObject, useEffect, useState } from 'react'

export type ElementSize = {
  width: number
  height: number
}

const EMPTY_SIZE: ElementSize = { width: 0, height: 0 }

export function useElementSize<T extends HTMLElement>(ref: RefObject<T>) {
  const [size, setSize] = useState<ElementSize>(EMPTY_SIZE)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const update = () => {
      const next = {
        width: element.clientWidth,
        height: element.clientHeight,
      }
      setSize(current => {
        if (
          current.width === next.width &&
          current.height === next.height
        ) {
          return current
        }
        return next
      })
    }

    update()

    const observer = new ResizeObserver(() => update())
    observer.observe(element)

    return () => observer.disconnect()
  }, [ref])

  return size
}
