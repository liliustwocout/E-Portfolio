import { useEffect, useRef, useState } from 'react'
import useInView from '../hooks/useInView.js'

// Plays only while on screen. Any failure (404, codec, autoplay blocked) leaves the poster.
export default function VideoFrame({ src, poster, sources, loop = true, muted = true, autoPlay = true, className = '', style, label, startAt = 0 }) {
  const wrap = useRef(null)
  const video = useRef(null)
  const inView = useInView(wrap, { rootMargin: '0px' })
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const v = video.current
    if (!v || failed) return
    if (inView && autoPlay) {
      if (startAt && v.currentTime < startAt) v.currentTime = startAt
      const p = v.play()
      if (p && typeof p.catch === 'function') p.catch(() => setFailed(true))
    } else {
      v.pause()
    }
  }, [inView, autoPlay, failed, startAt])

  return (
    <div ref={wrap} className={`video-frame ${className}`} style={style} data-state={failed ? 'poster' : 'video'}>
      {failed ? (
        poster ? <img src={poster} alt={label || ''} className="media-slot" style={{ objectFit: 'cover' }} /> : <div className="video-frame__blank" />
      ) : (
        <video
          ref={video}
          className="media-slot"
          style={{ objectFit: 'cover' }}
          poster={poster || undefined}
          loop={loop}
          muted={muted}
          playsInline
          preload="metadata"
          aria-label={label}
          onError={() => setFailed(true)}
          src={sources ? undefined : src}
        >
          {sources?.map((s) => <source key={s.src} src={s.src} type={s.type} onError={() => setFailed(true)} />)}
        </video>
      )}
    </div>
  )
}
