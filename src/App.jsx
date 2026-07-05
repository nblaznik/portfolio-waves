import { useEffect, useMemo, useState } from 'react'
import Stage from './components/Stage'
import SectionView from './components/SectionView'
import { getProfile } from './lib/content'
import { nearestStation, stationByKey } from './lib/stations'

// #589.0nm → the science station. A wavelength in the URL means "land cold,
// already tuned, section open".
function stationFromHash() {
  const m = location.hash.match(/^#(\d+(?:\.\d+)?)\s*nm$/i)
  if (!m) return null
  return nearestStation(parseFloat(m[1]))
}

export default function App() {
  const profile = getProfile()
  const deepLinked = useMemo(stationFromHash, [])
  const [open, setOpen] = useState(deepLinked)
  // cold = skip the cooling runway; only wavelength deep-links land cold
  const [cold, setCold] = useState(deepLinked != null)

  // lock the page scroll while reading a section, so the gas stays cold behind it
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  // live hash navigation: editing #…nm in the URL bar (or back/forward
  // stepping through visited sections) opens and tunes without a reload
  useEffect(() => {
    const onHash = () => setOpen(stationFromHash())
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])

  const openStation = (key) => {
    const s = stationByKey(key)
    if (!s) return
    setOpen(s)
    const hash = `#${s.nm.toFixed(1)}nm`
    if (location.hash !== hash) history.pushState(null, '', hash)
  }

  const closeStation = () => {
    setOpen(null)
    if (location.hash) history.pushState(null, '', location.pathname + location.search)
  }

  const reheat = () => {
    setCold(false)
    scrollTo(0, 0)
  }

  return (
    <>
      <Stage
        cold={cold}
        initialLam={deepLinked?.nm}
        tuneTo={open?.nm}
        profile={profile}
        onEnter={openStation}
        onReheat={reheat}
      />
      {open && <SectionView station={open} onClose={closeStation} />}
    </>
  )
}
