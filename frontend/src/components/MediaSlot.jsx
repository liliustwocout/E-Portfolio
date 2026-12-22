import { resolveMedia } from '../lib/media.js'
import { t } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'
import { sequenceFrames } from '../lib/sequence.js'
import Placeholder from './Placeholder.jsx'
import VideoFrame from './VideoFrame.jsx'
import ImageSequenceCanvas from './ImageSequenceCanvas.jsx'

const webm = (src) => src.replace(/\.mp4$/, '.webm')

export default function MediaSlot({ id, slots, fit = 'cover', className = '', style, loop = true, autoPlay = true, muted = true, compact = false, progress = 0, focus, startAt = 0 }) {
  const { lang } = useLang()
  const m = resolveMedia(id, slots)
  if (m.isPlaceholder) return <Placeholder slot={m} className={className} style={style} compact={compact} />
  const alt = t(m.alt, lang)
  const posterSrc = m.poster ? resolveMedia(m.poster, slots).src : null

  if (m.kind === 'video') {
    const sources = m.src.endsWith('.mp4') ? [{ src: webm(m.src), type: 'video/webm' }, { src: m.src, type: 'video/mp4' }] : null
    return (
      <VideoFrame src={m.src} sources={sources} poster={posterSrc} loop={loop} autoPlay={autoPlay} muted={muted}
        className={className} style={style} label={alt} startAt={startAt} />
    )
  }
  if (m.kind === 'sequence') {
    return <ImageSequenceCanvas frames={sequenceFrames(m.src, m.count || 1)} progress={progress} zoom={m.zoom} focus={focus} className={className} label={alt} />
  }
  const src = m.kind === 'model' ? posterSrc : m.src
  if (!src) return <Placeholder slot={m} className={className} style={style} compact={compact} />
  return <img className={`media-slot ${className}`} style={{ objectFit: fit, ...style }} data-slot={m.id} src={src} alt={alt} loading="lazy" decoding="async" />
}
