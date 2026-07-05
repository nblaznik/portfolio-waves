# nejc — cool & tune

Portfolio built on one physical idea: hot gases have smeared, Doppler-broadened
spectra — cooling makes spectral lines sharp. The site loads hot and disordered;
scrolling is evaporative cooling; the resolved spectrum is the permanent
navigation. Drag to tune a line, then press its ENTER button (or the Enter key)
to open the section. Contact links fade in once the gas is fully cold.

## Run it

```bash
npm install
npm run dev       # local dev server
npm run build     # production build in dist/
npm run preview   # serve the production build
```

## How the site behaves

- **Every visit** starts hot: the scroll-to-cool landing sequence
  (300 K → 50 nK).
- **Deep links**: every section lives at its wavelength — `#589.0nm` opens
  science, already cold and tuned. `#405.0nm` builds, `#460.0nm` art,
  `#532.0nm` flight, `#650.0nm` sound & field. The **↺ reheat** button on a
  cold landing replays the cooling.
- **Reduced motion**: with `prefers-reduced-motion`, the spectrum renders as a
  plain list — no canvas, no scroll hijack.

## Editing content

Everything displayed lives in `src/content/` — drop a file and it shows up:

| Section | Edit |
| --- | --- |
| intro / links | `src/content/profile.json` |
| builds (405 nm) | `src/content/projects/projects.json` (+ `projects/images/`) |
| digital art (460 nm) | drop images in `src/content/art/`, captions in `captions.json` |
| flight (532 nm) | `src/content/flight/videos.json` (YouTube IDs) |
| science (589 nm) | `src/content/science/science.json` |
| sound & field (650 nm) | `src/content/music/tracks.json` + `src/content/sports/sports.json` |

The five spectral lines themselves (wavelengths, titles, blurbs) are defined in
`src/lib/stations.js`.
