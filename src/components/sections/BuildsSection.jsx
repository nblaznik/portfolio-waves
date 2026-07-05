import { getProjects } from '../../lib/content'

export default function BuildsSection() {
  const projects = getProjects()

  return (
    <div className="sv-items">
      {projects.map((p) => (
        <div className="sv-item" key={p.title}>
          <span className="sv-year">{p.year}</span>
          <div>
            <div className="sv-item-title">
              {p.link ? (
                <a href={p.link} target="_blank" rel="noreferrer">
                  {p.title} ↗
                </a>
              ) : (
                p.title
              )}
            </div>
            <div className="sv-item-note">{p.description}</div>
            {p.imageUrl && <img className="sv-plate-img" src={p.imageUrl} alt={p.title} loading="lazy" />}
            {p.tags?.length > 0 && <div className="sv-tags">{p.tags.join(' · ')}</div>}
          </div>
        </div>
      ))}
    </div>
  )
}
