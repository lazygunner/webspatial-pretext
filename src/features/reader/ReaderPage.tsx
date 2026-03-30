import { ARTICLE_DECK, ARTICLE_TITLE } from '../../content/demoArticle'
import { ReadingSurface } from './ReadingSurface'

export function ReaderPage() {
  return (
    <main className="reader-page">
      <section className="reader-hero">
        <div className="reader-kicker">WebSpatial + Pretext</div>
        <h1 className="reader-title">{ARTICLE_TITLE}</h1>
        <p className="reader-deck">{ARTICLE_DECK}</p>
      </section>

      <ReadingSurface />
    </main>
  )
}
