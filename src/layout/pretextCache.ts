import {
  prepareWithSegments,
  type PreparedTextWithSegments,
} from '@chenglou/pretext'

const preparedCache = new Map<string, PreparedTextWithSegments>()

export function getPreparedParagraph(
  text: string,
  font: string,
): PreparedTextWithSegments {
  const key = `${font}::${text}`
  const cached = preparedCache.get(key)
  if (cached !== undefined) return cached

  const prepared = prepareWithSegments(text, font)
  preparedCache.set(key, prepared)
  return prepared
}
