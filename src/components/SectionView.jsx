import { useEffect } from 'react'
import { accentOf } from '../lib/stations'
import ScienceSection from './sections/ScienceSection'
import BuildsSection from './sections/BuildsSection'
import ArtSection from './sections/ArtSection'
import FlightSection from './sections/FlightSection'
import SoundFieldSection from './sections/SoundFieldSection'

const BODIES = {
  science: ScienceSection,
  builds: BuildsSection,
  art: ArtSection,
  flight: FlightSection,
  sound: SoundFieldSection,
}

// Full-page reading view for one spectral line. Closing it returns you to the
// spectrum, still tuned to this wavelength.
export default function SectionView({ station, onClose }) {
  const accent = accentOf(station)
  const Body = BODIES[station.key]

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="section-view" role="dialog" aria-modal="true" aria-label={station.title}>
      <div
        className="sv-tint"
        style={{
          background: `radial-gradient(1200px 500px at 50% -10%, ${accent.replace('rgb', 'rgba').replace(')', ',0.13)')}, rgba(11,13,16,0) 70%)`,
        }}
      />
      <button type="button" className="sv-close" onClick={onClose} aria-label="Close — back to the spectrum">
        ×
      </button>
      <div className="sv-inner">
        <div className="sv-no" style={{ color: accent }}>
          λ {station.nm.toFixed(1)} · {station.tag}
        </div>
        <h2>{station.title}</h2>
        <p className="sv-blurb">{station.blurb}</p>
        <Body accent={accent} />
        <button type="button" className="sv-return" onClick={onClose}>
          ← BACK TO THE SPECTRUM
        </button>
      </div>
    </div>
  )
}
