import articleMarkdown from './textcontent.md?raw'

export const ARTICLE_TITLE = 'LV x YK Speedy Bandoulière 20'

export const ARTICLE_DECK =
  'A bilingual product reading surface prototype where the Speedy model stays pinned to the page and the surrounding typography reflows around it.'

export const ARTICLE_PARAGRAPHS = articleMarkdown
  .split(/\n\s*\n/g)
  .map(paragraph => paragraph.trim())
  .filter(Boolean)
