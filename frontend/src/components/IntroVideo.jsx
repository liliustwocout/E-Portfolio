import { resolveMedia } from '../lib/media.js'
import { t } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'
import MediaSlot from './MediaSlot.jsx'

// A project's film: some have a voice, so it waits for a click and shows the browser's own controls.
export default function IntroVideo({ id, ref }) {
  const { lang } = useLang()
  const m = resolveMedia(id)
  if (m.isPlaceholder) return <MediaSlot id={id} compact />
  return (
    <video ref={ref} className="film" controls playsInline preload="none" poster={m.poster ? resolveMedia(m.poster).src : undefined} aria-label={t(m.alt, lang)}>
      <source src={m.src.replace(/\.mp4$/, '.webm')} type="video/webm" />
      <source src={m.src} type="video/mp4" />
    </video>
  )
}
