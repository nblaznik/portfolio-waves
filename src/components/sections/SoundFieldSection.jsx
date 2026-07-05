import { getMusicTracks, getSports } from '../../lib/content'
import { MusicEmbed } from '../Embeds'

export default function SoundFieldSection({ accent }) {
  const tracks = getMusicTracks()
  const sports = getSports()

  return (
    <>
      <div className="sv-kicker">RECORDINGS</div>
      {tracks.length === 0 ? (
        <p className="sv-empty">
          Nothing playing yet. Add tracks to <code>src/content/music/tracks.json</code> — YouTube,
          SoundCloud or Spotify.
        </p>
      ) : (
        <div className="sv-films">
          {tracks.map((t, i) => (
            <figure key={`${t.id}-${i}`}>
              <MusicEmbed track={t} accent={accent} />
              <figcaption>
                <span className="sv-item-title">{t.title}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      <div className="sv-kicker">FIELD NOTES</div>
      <div className="sv-items">
        {sports.map((s) => (
          <div className="sv-item" key={s.title}>
            <div>
              <div className="sv-item-title">{s.title}</div>
              <div className="sv-item-note">{s.note}</div>
              {s.imageUrl && <img className="sv-plate-img" src={s.imageUrl} alt={s.title} loading="lazy" />}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
