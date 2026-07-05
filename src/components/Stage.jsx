import { useEffect, useRef, useState } from 'react'
import { STATIONS, NM_MIN, NM_MAX, nmToRGB, accentOf, nearestStation } from '../lib/stations'

// ---------------------------------------------------------------------------
// The experience: a gas of ~550 particles, one cloud per section. Scrolling
// is evaporative cooling — positions condense onto spectral lines whose width
// shrinks as the temperature drops (Doppler broadening). Once resolved
// (~50 nK), the spectrum is the navigation: drag to tune, then press the
// ENTER button (or the Enter key) to open the tuned section.
// ---------------------------------------------------------------------------

const PAD = 0.06 // horizontal padding fraction of the spectrum axis

const CAPTIONS = [
  { at: 0.02, text: 'I make cool things. this is them at room temperature.' },
  { at: 0.34, text: 'order is a low-temperature phenomenon.' },
  { at: 0.66, text: 'nearly frozen. perfect order exists to be broken.' },
]

const LINK_LABELS = {
  github: 'GitHub',
  linkedin: 'LinkedIn',
  scholar: 'Scholar',
  instagram: 'Instagram',
  email: 'Email',
  cv: 'CV',
}

function gauss() {
  let s = 0
  for (let i = 0; i < 4; i++) s += Math.random()
  return (s - 2) / 1
}

function ContactLinks({ links }) {
  return Object.entries(links).map(([key, url]) => (
    <a
      key={key}
      href={key === 'email' ? `mailto:${url}` : url}
      target={key === 'email' ? undefined : '_blank'}
      rel="noreferrer"
    >
      {LINK_LABELS[key] || key}
    </a>
  ))
}

export default function Stage({ cold, initialLam, tuneTo, profile, onEnter, onReheat }) {
  const [reduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)

  const wrapRef = useRef(null)
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const tvalRef = useRef(null)
  const tunitRef = useRef(null)
  const lamBoxRef = useRef(null)
  const lvalRef = useRef(null)
  const hintRef = useRef(null)
  const reheatRef = useRef(null)
  const contactRef = useRef(null)
  const lineRefs = useRef([])
  const stationRefs = useRef([])
  const enterRefs = useRef([])

  // λ survives re-renders and reheats — closing a section returns you to the
  // spectrum still tuned to its line.
  const lamRef = useRef(initialLam ?? 589)
  const lamTargetRef = useRef(initialLam ?? 589)
  const onEnterRef = useRef(onEnter)
  onEnterRef.current = onEnter

  // a section opened from outside (hash edit, back/forward) tunes the cursor
  useEffect(() => {
    if (tuneTo != null) lamTargetRef.current = tuneTo
  }, [tuneTo])

  useEffect(() => {
    if (reduced) return undefined

    const wrap = wrapRef.current
    const stage = stageRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    let W = 0
    let H = 0
    let parts = []
    let dragging = false
    let resolved = false
    let time = 0
    let raf = 0
    let activeIdx = -1
    // duration-based crossfade (not a frame lerp — that shape is always
    // ease-out). Each station eases in slowly over ENTER_MS and drops away
    // faster over EXIT_MS; `from` lets it restart smoothly if interrupted.
    const ENTER_MS = 2200
    const EXIT_MS = 700
    const textState = STATIONS.map(() => ({ op: 0, target: 0, from: 0, start: 0 }))
    const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

    const nmToX = (nm) => W * PAD + ((nm - NM_MIN) / (NM_MAX - NM_MIN)) * W * (1 - 2 * PAD)
    const xToNm = (x) => NM_MIN + ((x - W * PAD) / (W * (1 - 2 * PAD))) * (NM_MAX - NM_MIN)

    function resize() {
      W = stage.clientWidth
      H = stage.clientHeight
      canvas.width = W
      canvas.height = H
      const perLine = 110
      parts = []
      STATIONS.forEach((s, si) => {
        for (let i = 0; i < perLine; i++) {
          parts.push({
            si,
            x0: Math.random() * W, // hot position
            y0: Math.random() * H,
            gx: gauss(), // broadening offset
            yT: H * (0.24 + Math.random() * 0.5), // resolved y along the line
            tw: 0.5 + Math.random(), // twinkle rate
            ph: Math.random() * 6.28,
          })
        }
      })
    }
    resize()

    function progress() {
      const r = wrap.getBoundingClientRect()
      const denom = r.height - innerHeight
      if (denom <= 0) return 1
      return Math.max(0, Math.min(1, -r.top / denom))
    }

    function setTemp(p) {
      const logT = Math.log10(300) + p * (Math.log10(50e-9) - Math.log10(300))
      const T = 10 ** logT
      let v
      let u
      if (T >= 1) {
        v = T.toFixed(0)
        u = 'K'
      } else if (T >= 1e-3) {
        v = (T * 1e3).toFixed(0)
        u = 'mK'
      } else if (T >= 1e-6) {
        v = (T * 1e6).toFixed(0)
        u = 'μK'
      } else {
        v = (T * 1e9).toFixed(0)
        u = 'nK'
      }
      tvalRef.current.textContent = v
      tunitRef.current.textContent = u
    }

    // pointer → wavelength (only once resolved)
    function setLam(e) {
      const t = e.touches ? e.touches[0] : e
      lamTargetRef.current = Math.max(NM_MIN + 8, Math.min(NM_MAX - 8, xToNm(t.clientX)))
    }
    const onDown = (e) => {
      if (resolved) {
        dragging = true
        setLam(e)
      }
    }
    const onMove = (e) => {
      if (dragging) setLam(e)
    }
    const onUp = () => {
      dragging = false
    }
    const onKey = (e) => {
      if (e.key !== 'Enter' || !resolved) return
      const s = nearestStation(lamTargetRef.current, 10)
      if (s) onEnterRef.current(s.key)
    }

    stage.addEventListener('mousedown', onDown)
    addEventListener('mousemove', onMove)
    addEventListener('mouseup', onUp)
    stage.addEventListener('touchstart', onDown, { passive: true })
    stage.addEventListener('touchmove', onMove, { passive: true })
    addEventListener('touchend', onUp)
    addEventListener('keydown', onKey)
    addEventListener('resize', resize)

    function frame() {
      time += 0.016
      const p = progress()
      setTemp(p)
      resolved = p > 0.96
      stage.style.cursor = resolved ? 'ew-resize' : 'default'

      // captions during cooling
      CAPTIONS.forEach((c, i) => {
        const el = lineRefs.current[i]
        if (el) el.style.opacity = p > c.at && p < c.at + 0.28 ? 1 : 0
      })
      lamBoxRef.current.style.opacity = resolved ? 1 : 0
      hintRef.current.textContent = resolved ? 'drag to tune · break a line open' : 'scroll to cool'
      hintRef.current.style.opacity = p > 0.9 && !resolved ? 0 : 1
      contactRef.current.classList.toggle('show', resolved)
      if (reheatRef.current) {
        const show = resolved && cold
        reheatRef.current.style.opacity = show ? 1 : 0
        reheatRef.current.style.pointerEvents = show ? 'auto' : 'none'
      }

      // gentle snap to the nearest line when idle
      if (resolved && !dragging) {
        const best = nearestStation(lamTargetRef.current, 16)
        if (best) lamTargetRef.current += (best.nm - lamTargetRef.current) * 0.06
      }
      lamRef.current += (lamTargetRef.current - lamRef.current) * 0.12
      const lam = lamRef.current
      if (resolved) lvalRef.current.textContent = lam.toFixed(1)

      // station text: exactly one line is "active" (nearest, within range).
      // On a change, kick off a real, timestamped ease-in-out crossfade —
      // slow at both ends — independent of frame rate.
      const now = performance.now()
      let nextActive = -1
      if (resolved) {
        let bd = Infinity
        STATIONS.forEach((s, i) => {
          const d = Math.abs(lam - s.nm)
          if (d < bd) {
            bd = d
            nextActive = i
          }
        })
        if (bd >= 26) nextActive = -1
      }
      if (nextActive !== activeIdx) {
        STATIONS.forEach((s, i) => {
          const st = textState[i]
          const target = i === nextActive ? 1 : 0
          if (st.target !== target) {
            st.from = st.op
            st.target = target
            st.start = now
          }
        })
        activeIdx = nextActive
      }
      STATIONS.forEach((s, i) => {
        const el = stationRefs.current[i]
        if (!el) return
        const st = textState[i]
        const duration = st.target === 1 ? ENTER_MS : EXIT_MS
        const t = Math.min(1, (now - st.start) / duration)
        st.op = st.from + (st.target - st.from) * easeInOutCubic(t)
        el.style.opacity = st.op.toFixed(3)
        const btn = enterRefs.current[i]
        if (btn) btn.style.pointerEvents = st.op > 0.6 ? 'auto' : 'none'
      })

      const order = Math.min(1, Math.pow(p, 1.5) * 1.04)
      const jitter = (1 - order) ** 2 * 12
      const sigma = 1.4 + (1 - order) ** 2 * (W * 0.18) // Doppler broadening, √T-ish
      const sat = 0.15 + order * 0.75

      ctx.clearRect(0, 0, W, H)

      // ambient wash of the tuned wavelength
      if (resolved) {
        const [r, g, b] = nmToRGB(lam, 0.8)
        const wash = ctx.createRadialGradient(nmToX(lam), H * 0.5, 30, nmToX(lam), H * 0.5, H)
        wash.addColorStop(0, `rgba(${r},${g},${b},0.13)`)
        wash.addColorStop(1, 'rgba(11,13,16,0)')
        ctx.fillStyle = wash
        ctx.fillRect(0, 0, W, H)
      }

      // particles
      for (const q of parts) {
        const s = STATIONS[q.si]
        const lineX = nmToX(s.nm)
        const tx = lineX + q.gx * sigma
        const x = q.x0 * (1 - order) + tx * order + (Math.random() - 0.5) * jitter
        const y = q.y0 * (1 - order) + q.yT * order + (Math.random() - 0.5) * jitter
        const near = resolved ? Math.exp(-((lam - s.nm) ** 2) / 180) : 0
        const twinkle = 0.75 + 0.25 * Math.sin(time * q.tw * 3 + q.ph)
        const [r, g, b] = nmToRGB(s.nm, sat)
        // on resonance the light excites the atoms — the tuned line trembles
        const excite = near * 3
        ctx.fillStyle = `rgba(${r},${g},${b},${(0.3 + order * 0.45 + near * 0.25) * twinkle})`
        const rad = 1.4 + order * 0.8 + near * 1.3
        ctx.beginPath()
        ctx.arc(x + (Math.random() - 0.5) * excite, y + (Math.random() - 0.5) * excite, rad, 0, 7)
        ctx.fill()
      }

      // resolved chrome: axis, ticks, cursor line
      if (order > 0.85) {
        const a = (order - 0.85) / 0.15
        const y0 = H * 0.8
        ctx.fillStyle = `rgba(232,236,239,${0.18 * a})`
        ctx.fillRect(W * PAD, y0, W * (1 - 2 * PAD), 1)
        ctx.font = '10px ui-monospace, Menlo, monospace'
        ctx.textAlign = 'center'
        for (const s of STATIONS) {
          const x = nmToX(s.nm)
          const near = resolved ? Math.exp(-((lam - s.nm) ** 2) / 180) : 0
          ctx.fillStyle = `rgba(232,236,239,${(0.35 + near * 0.6) * a})`
          ctx.fillText(s.nm.toFixed(0), x, y0 + 18)
        }
        if (resolved) {
          ctx.fillStyle = 'rgba(232,236,239,0.85)'
          ctx.fillRect(nmToX(lam) - 0.5, H * 0.12, 1, H * 0.71)
        }
      }

      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      stage.removeEventListener('mousedown', onDown)
      removeEventListener('mousemove', onMove)
      removeEventListener('mouseup', onUp)
      stage.removeEventListener('touchstart', onDown)
      stage.removeEventListener('touchmove', onMove)
      removeEventListener('touchend', onUp)
      removeEventListener('keydown', onKey)
      removeEventListener('resize', resize)
    }
  }, [cold, reduced])

  if (reduced) {
    return (
      <div className="static-nav">
        <div className="tag">{profile.tagline}</div>
        <h1>{profile.name}</h1>
        {STATIONS.map((s) => (
          <div key={s.key} className="static-station">
            <div className="no" style={{ color: accentOf(s) }}>
              λ {s.nm.toFixed(1)} · {s.tag}
            </div>
            <h3>{s.title}</h3>
            <p>{s.blurb}</p>
            <button type="button" className="enter" onClick={() => onEnter(s.key)}>
              ENTER →
            </button>
          </div>
        ))}
        <div className="static-contact">
          <ContactLinks links={profile.links} />
        </div>
      </div>
    )
  }

  return (
    <div className="stage-wrap" ref={wrapRef} style={{ height: cold ? '100vh' : '420vh' }}>
      <div className="stage" ref={stageRef}>
        <canvas ref={canvasRef} />
        <div className="hud-name">
          {profile.name}
          <div className="hud-tag">{profile.tagline}</div>
        </div>
        <div className="hud-right">
          <div>
            <span className="val" ref={tvalRef}>
              300
            </span>{' '}
            <span className="val" ref={tunitRef}>
              K
            </span>
            <div className="lbl">TEMPERATURE</div>
          </div>
          <div className="hud-lam" ref={lamBoxRef}>
            <span className="val" ref={lvalRef}>
              589.0
            </span>
            <div className="lbl">λ / NM</div>
          </div>
        </div>
        <div className="stage-lines">
          {CAPTIONS.map((c, i) => (
            <div
              key={c.at}
              className="line"
              ref={(el) => {
                lineRefs.current[i] = el
              }}
            >
              {c.text}
            </div>
          ))}
        </div>
        {STATIONS.map((s, i) => (
          <div
            key={s.key}
            className="station-info"
            ref={(el) => {
              stationRefs.current[i] = el
            }}
          >
            <div className="no" style={{ color: accentOf(s) }}>
              λ {s.nm.toFixed(1)} · {s.tag}
            </div>
            <h3>{s.title}</h3>
            <p>{s.blurb}</p>
            <button
              type="button"
              className="enter"
              ref={(el) => {
                enterRefs.current[i] = el
              }}
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation()
                onEnter(s.key)
              }}
            >
              ENTER →
            </button>
          </div>
        ))}
        <div className="contact" ref={contactRef}>
          <div className="lbl">CONTACT</div>
          <ContactLinks links={profile.links} />
        </div>
        <div className="hint" ref={hintRef}>
          scroll to cool
        </div>
        <button type="button" className="reheat" ref={reheatRef} onClick={onReheat}>
          ↺ reheat
        </button>
      </div>
    </div>
  )
}
