import { useRef, useState } from 'react'
import Lightbox from '../components/Lightbox.jsx'
import MediaSlot from '../components/MediaSlot.jsx'
import PhotoTable, { OPEN } from '../components/PhotoTable.jsx'
import StampMap from '../components/StampMap.jsx'
import useReducedMotion from '../hooks/useReducedMotion.js'
import useSceneProgress from '../hooks/useSceneProgress.js'
import { content } from '../content/index.js'
import { cutSpan } from '../lib/cuts.js'
import { resolveMedia } from '../lib/media.js'
import { clamp01, scrollToId, scrollToY } from '../lib/scroll.js'
import { rideAt } from '../lib/stops.js'
import { t } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'

const C = {
  title: { en: 'Through the window', vi: 'Qua ô cửa sổ' },
  intro: { en: 'Three places I keep going back to in my head', vi: 'Ba nơi mình cứ nhớ mãi' },
  origin: { en: 'where the journey began', vi: 'nơi hành trình bắt đầu' },
  back: { en: 'Back to the start', vi: 'Về đầu hành trình' },
  album: { en: 'Open album', vi: 'Xem album' },
}
const rideEnd = () => `bottom-=${OPEN * window.innerHeight} bottom`
const POLES = [0.24, 0.5, 0.77] // when, between two places, a pole whips past

// Own clip once there is one, else the painting of the place.
const viewOf = (tr) => {
  const own = resolveMedia(tr.clip)
  return own.isPlaceholder || own.status === 'stock' ? `G17.${tr.id}` : tr.clip
}

export default function S08Travel() {
  const wrap = useRef(null)
  const { lang } = useLang()
  const reduced = useReducedMotion()
  const [hover, setHover] = useState(null)
  const [album, setAlbum] = useState(null)
  const travels = content.travels
  const p = useSceneProgress(wrap, { end: rideEnd })
  const count = travels.length + 1 // the coast we come from, then the places
  const at = rideAt(p, count, 0.46), here = Math.round(at), f = at % 1
  const active = hover ?? travels[here - 1]?.id ?? null

  const goTo = (i) => {
    if (reduced) return
    const r = wrap.current.getBoundingClientRect(), a = cutSpan(wrap.current.closest('[data-scene]')).in
    scrollToY(r.top + window.scrollY + a + clamp01(i / (count - 1)) * (r.height - window.innerHeight * (1 + OPEN) - a))
  }

  const ticket = (tr) => (
    <article key={tr.id} className="pass" data-testid="travel-window" data-id={tr.id} data-active={active === tr.id ? 'true' : 'false'} inert={!reduced && active !== tr.id}>
      <div className="pass__main">
        <h3 className="pass__place title-display">{t(tr.place, lang)}</h3>
        {(t(tr.province, lang) !== t(tr.place, lang) || (tr.date && tr.date !== 'TODO')) && (
          <p className="pass__meta">{[t(tr.province, lang) !== t(tr.place, lang) && t(tr.province, lang), tr.date !== 'TODO' && tr.date].filter(Boolean).join(', ')}</p>
        )}
        <p className="pass__cap">{t(tr.caption, lang)}</p>
        {tr.isOrigin && <p className="pass__origin">★ {t(C.origin, lang)}</p>}
        {tr.isOrigin && <button type="button" className="btn btn--primary pass__btn" onClick={() => scrollToId('s02', { reducedMotion: reduced })}>↺ {t(C.back, lang)}</button>}
        {tr.album.some((id) => !resolveMedia(id).isPlaceholder) && <button type="button" className="btn btn--primary pass__btn" onClick={() => setAlbum(tr)}>{t(C.album, lang)}</button>}
      </div>
      <span className="pass__stamp" aria-hidden="true">{!resolveMedia(tr.stamp).isPlaceholder && <MediaSlot id={tr.stamp} compact />}</span>
    </article>
  )
  const box = album && <Lightbox items={album.album} index={0} onClose={() => setAlbum(null)} />

  if (reduced) {
    return (
      <div className="s08 s08--still">
        <h2 className="title-display s08__title">{t(C.title, lang)}</h2>
        {travels.map((tr) => <div key={tr.id} className="s08__still"><MediaSlot id={viewOf(tr)} />{ticket(tr)}</div>)}
        <StampMap travels={travels} activeId={active} onHover={setHover} />
        <PhotoTable />
        {box}
      </div>
    )
  }
  return (
    <div className="s08">
      <div ref={wrap} className="s08__ride" style={{ '--stops': count }}>
        <div className="s08__stage">
          <div className="win">
            <div className="win__view" role="img" aria-label={t(C.title, lang)}>
              {['G16.whole', ...travels.map(viewOf)].map((id, i) => Math.abs(i - at) < 1.25 && (
                <div key={id} className="win__world" style={{ transform: `translate3d(${((i - at) * 100).toFixed(2)}%, 0, 0)`, zIndex: i }}>
                  <div style={{ transform: `translate3d(${((at - i) * 11).toFixed(2)}%, 0, 0) scale(${(1.02 + 0.05 * Math.abs(i - at)).toFixed(3)})` }}><MediaSlot id={id} compact /></div>
                </div>
              ))}
              {f > 0 && POLES.map((k) => <i key={k} className="win__pole" style={{ transform: `translate3d(${((k - f) * 620).toFixed(1)}cqw, 0, 0)` }} />)}
              <span className="win__glass" />
            </div>
            <div className="win__frame" aria-hidden="true"><MediaSlot id="G17.window" /></div>
          </div>

          <header className="s08__head">
            <h2 className="title-display s08__title">{t(C.title, lang)}</h2>
            <p className={`s08__intro ${here === 0 ? 'is-on' : ''}`}>{t(C.intro, lang)}</p>
          </header>
          <div className="s08__passes">{travels.map(ticket)}</div>
          <div className="s08__map"><StampMap travels={travels} activeId={active} onHover={setHover} onPick={(id) => { setHover(null); goTo(1 + travels.findIndex((x) => x.id === id)) }} /></div>
        </div>
      </div>
      <PhotoTable />
      {box}
    </div>
  )
}
