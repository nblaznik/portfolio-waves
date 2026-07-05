import { useState } from 'react'

// YouTube embed that only loads the iframe on click — until then it shows
// the video thumbnail with a play button in the section's line color.
export function LazyYouTube({ id, title, accent = '#6fcf82' }) {
  const [playing, setPlaying] = useState(false)

  if (playing) {
    return (
      <div className="embed-frame">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    )
  }

  return (
    <button type="button" className="yt-thumb" onClick={() => setPlaying(true)} aria-label={`Play: ${title}`}>
      <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt={title} loading="lazy" />
      <span className="yt-play">
        <svg width="60" height="60" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="26" fill="#0b0d10" opacity="0.85" />
          <circle cx="32" cy="32" r="26" fill="none" stroke={accent} strokeWidth="1.5" strokeDasharray="4 3" />
          <path d="M26 21 L45 32 L26 43 Z" fill={accent} />
        </svg>
      </span>
    </button>
  )
}

function spotifyEmbedUrl(url) {
  try {
    const u = new URL(url)
    if (!u.pathname.startsWith('/embed')) u.pathname = '/embed' + u.pathname
    return u.toString()
  } catch {
    return url
  }
}

export function MusicEmbed({ track, accent }) {
  if (track.type === 'youtube') {
    return <LazyYouTube id={track.id} title={track.title} accent={accent} />
  }
  if (track.type === 'soundcloud') {
    return (
      <iframe
        className="embed-strip"
        height="130"
        allow="autoplay"
        title={track.title}
        src={`https://w.soundcloud.com/player/?url=${encodeURIComponent(track.id)}&auto_play=false&show_user=true`}
      />
    )
  }
  if (track.type === 'spotify') {
    return (
      <iframe
        className="embed-strip"
        height="152"
        title={track.title}
        src={spotifyEmbedUrl(track.id)}
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
      />
    )
  }
  return null
}
