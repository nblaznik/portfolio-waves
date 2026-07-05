// ---------------------------------------------------------------------------
// The spectrum. Each station is one emission line = one section of the site.
// Wavelengths are the site's addresses: #589.0nm deep-links straight to
// science, already cold.
// ---------------------------------------------------------------------------

export const NM_MIN = 390
export const NM_MAX = 690

export const STATIONS = [
  {
    key: 'builds',
    nm: 405,
    tag: 'BUILDS',
    title: 'Things I made on purpose',
    blurb:
      'BECsplorer, genetic triangle portraits, this website. Violet — the wavelength of the laser diodes in half my projects.',
  },
  {
    key: 'art',
    nm: 460,
    tag: 'DIGITAL ART',
    title: 'Pixels arranged with intent',
    blurb: 'Generative work, renders, drawings. The gallery hangs in the blue.',
  },
  {
    key: 'flight',
    nm: 532,
    tag: 'FLIGHT',
    title: 'Europe, from 120 m up',
    blurb: 'Aerial films from quiet mornings. Green, like the hills they are mostly of.',
  },
  {
    key: 'science',
    nm: 589,
    tag: 'SCIENCE — THE SODIUM LINE',
    title: 'Holography of ultracold gases',
    blurb:
      'This line is why the whole site is built this way: 589.0 nm is the light sodium atoms emit — the atoms I image. PhD defense: March 2026.',
  },
  {
    key: 'sound',
    nm: 650,
    tag: 'SOUND & FIELD',
    title: 'Music, chess, mountains',
    blurb:
      'The long-wavelength end: slower, warmer, off duty. Former national U18 chess champion, founder of Hermes.',
  },
]

export function stationByKey(key) {
  return STATIONS.find((s) => s.key === key) || null
}

export function nearestStation(nm, tolerance = 10) {
  let best = null
  let bd = Infinity
  for (const s of STATIONS) {
    const d = Math.abs(nm - s.nm)
    if (d < bd) {
      bd = d
      best = s
    }
  }
  return bd <= tolerance ? best : null
}

// Approximate visible-spectrum wavelength → RGB. sat < 1 washes the color
// toward grey, which is how the "hot" unresolved gas looks.
export function nmToRGB(nm, sat) {
  let r = 0
  let g = 0
  let b = 0
  if (nm < 440) {
    r = (440 - nm) / 60
    b = 1
  } else if (nm < 490) {
    g = (nm - 440) / 50
    b = 1
  } else if (nm < 510) {
    g = 1
    b = (510 - nm) / 20
  } else if (nm < 580) {
    r = (nm - 510) / 70
    g = 1
  } else if (nm < 645) {
    r = 1
    g = (645 - nm) / 65
  } else {
    r = 1
  }
  const mix = 1 - sat
  return [r, g, b].map((v) => Math.round((v * sat + 0.55 * mix) * 225 + 15))
}

export function accentOf(station) {
  const [r, g, b] = nmToRGB(station.nm, 0.8)
  return `rgb(${r},${g},${b})`
}
