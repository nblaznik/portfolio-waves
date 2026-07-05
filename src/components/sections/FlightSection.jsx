import { getFlightVideos } from '../../lib/content'
import { LazyYouTube } from '../Embeds'

export default function FlightSection({ accent }) {
  const videos = getFlightVideos()

  if (videos.length === 0) {
    return (
      <p className="sv-empty">
        No films yet. Add entries to <code>src/content/flight/videos.json</code> — each one just
        needs a YouTube ID.
      </p>
    )
  }

  return (
    <div className="sv-films">
      {videos.map((v, i) => (
        <figure key={`${v.youtubeId}-${i}`}>
          <LazyYouTube id={v.youtubeId} title={v.title} accent={accent} />
          <figcaption>
            <span className="sv-item-title">{v.title}</span>
            <span className="sv-item-note">
              {' '}
              — {v.location}
              {v.date ? ` · ${v.date}` : ''}
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  )
}
