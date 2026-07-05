import { getArtPieces } from '../../lib/content'

// Art hangs as plates: one piece per row, caption underneath.
export default function ArtSection() {
  const pieces = getArtPieces()

  if (pieces.length === 0) {
    return (
      <p className="sv-empty">
        The gallery is empty. Drop images into <code>src/content/art/</code> and they hang
        themselves — optional titles and captions go in <code>captions.json</code>.
      </p>
    )
  }

  return (
    <div className="sv-plates">
      {pieces.map((piece) => (
        <figure key={piece.file}>
          <img src={piece.url} alt={piece.title} loading="lazy" />
          <figcaption>
            <span className="sv-item-title">{piece.title}</span>
            {piece.note && <span className="sv-item-note"> — {piece.note}</span>}
          </figcaption>
        </figure>
      ))}
    </div>
  )
}
