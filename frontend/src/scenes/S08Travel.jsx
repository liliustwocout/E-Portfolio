import { useRef, useState } from 'react'
import Lightbox from '../components/Lightbox.jsx'
import MediaSlot from '../components/MediaSlot.jsx'
import PhotoTable, { OPEN } from '../components/PhotoTable.jsx'
import StampMap from '../components/StampMap.jsx'
import useReducedMotion from '../hooks/useReducedMotion.js'
import useRide from '../hooks/useRide.js'
import { content } from '../content/index.js'
import { resolveMedia } from '../lib/media.js'
import { scrollToId, scrollToY } from '../lib/scroll.js'
import { t } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'

const C = {
  title: { en: 'Through the window', vi: 'Qua ô cửa sổ', ja: '車窓から' },
  intro: { en: 'Three places I keep going back to in my head', vi: 'Ba nơi mình cứ nhớ mãi', ja: '今も心に残る3つの場所' },
  origin: { en: 'where the journey began', vi: 'nơi hành trình bắt đầu', ja: '旅の始まりの場所' },
  back: { en: 'Back to the start', vi: 'Về đầu hành trình', ja: '旅の始めに戻る' },
  album: { en: 'Open album', vi: 'Xem album', ja: 'アルバムを見る' },
}
const POLES = [0.24, 0.5, 0.77] // when, between two places, a pole whips past

// Only the photos that are there: an empty slot never shows in the album.
const photosOf = (tr) => tr.album.filter((id) => !resolveMedia(id).isPlaceholder)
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
  const count = travels.length + 1 // the coast we come from, then the places
  const views = ['G16.whole', ...travels.map(viewOf)]
  const worlds = useRef([]), poles = useRef([])
  // Only transforms and visibility change while the train moves.
  const draw = (at) => {
    worlds.current.forEach((el, i) => {
      if (!el) return
      const d = i - at, on = Math.abs(d) < 1.24
      el.style.visibility = on ? 'visible' : 'hidden'
      if (!on) return
      el.style.transform = `translate3d(${(d * 100).toFixed(2)}%, 0, 0)`
      el.firstChild.style.transform = `translate3d(${(-d * 11).toFixed(2)}%, 0, 0) scale(${(1.02 + 0.05 * Math.abs(d)).toFixed(3)})`
    })
    const f = at % 1
    poles.current.forEach((el, k) => {
      if (!el) return
      el.style.visibility = f > 0 ? 'visible' : 'hidden'
      el.style.transform = `translate3d(${((POLES[k] - f) * 620).toFixed(1)}cqw, 0, 0)`
    })
  }
  const { here, yOf } = useRide(wrap, count, { draw, tail: OPEN, on: !reduced })
  const active = hover ?? travels[here - 1]?.id ?? null

  const goTo = (i) => {
    if (!reduced) scrollToY(yOf(i), { calm: 2.2 })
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
        {photosOf(tr).length > 0 && <button type="button" className="btn btn--primary pass__btn" onClick={() => setAlbum(tr)}>{t(C.album, lang)}</button>}
      </div>
      <span className="pass__stamp" aria-hidden="true">{!resolveMedia(tr.stamp).isPlaceholder && <MediaSlot id={tr.stamp} compact />}</span>
    </article>
  )
  const box = album && <Lightbox items={photosOf(album)} index={0} onClose={() => setAlbum(null)} />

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
              {views.map((id, i) => (
                <div key={id} ref={(el) => { worlds.current[i] = el }} className="win__world" style={{ zIndex: i }}>
                  <div>{Math.abs(i - here) < 2 && <MediaSlot id={id} compact />}</div>
                </div>
              ))}
              {POLES.map((k, i) => <i key={k} ref={(el) => { poles.current[i] = el }} className="win__pole" />)}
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
