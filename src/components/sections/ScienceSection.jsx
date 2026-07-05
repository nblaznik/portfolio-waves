import { getScience } from '../../lib/content'

// Publications set like references, as promised.
export default function ScienceSection({ accent }) {
  const science = getScience()

  return (
    <>
      <p className="sv-lead">{science.blurb}</p>

      <div className="sv-block" style={{ borderColor: accent }}>
        <div className="sv-kicker">THESIS</div>
        <div className="sv-item-title">{science.thesis.title}</div>
        <div className="sv-item-note">
          {science.thesis.institution} · {science.thesis.note}
        </div>
      </div>

      <div className="sv-kicker">HIGHLIGHTS</div>
      <div className="sv-items">
        {science.highlights.map((h) => (
          <div className="sv-item" key={h.title}>
            <div>
              <div className="sv-item-title">
                {h.link ? (
                  <a href={h.link} target="_blank" rel="noreferrer">
                    {h.title} ↗
                  </a>
                ) : (
                  h.title
                )}
              </div>
              <div className="sv-item-note">{h.note}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="sv-kicker">PUBLICATIONS</div>
      <ol className="sv-refs">
        {science.publications.map((p) => (
          <li key={p.title}>
            {p.authors} ({p.year}). <em>{p.title}</em>. <span className="sv-venue">{p.venue}</span>.
          </li>
        ))}
      </ol>
    </>
  )
}
