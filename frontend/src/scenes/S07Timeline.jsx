import { useEffect, useMemo, useRef, useState } from 'react'
import Birds from '../components/Birds.jsx'
import MediaSlot from '../components/MediaSlot.jsx'
import useSceneProgress from '../hooks/useSceneProgress.js'
import useStops from '../hooks/useStops.js'
import useReducedMotion from '../hooks/useReducedMotion.js'
import { content } from '../content/index.js'
import { resolveMedia } from '../lib/media.js'
import { clamp01 } from '../lib/scroll.js'
import { t } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'

const C = {
  title: { en: 'The coastal line', vi: 'Tuyến ven biển' },
  sub: { en: 'Milestones, one station at a time', vi: 'Từng cột mốc, từng nhà ga' },
  prev: { en: 'Previous milestone', vi: 'Mốc trước' },
  next: { en: 'Next milestone', vi: 'Mốc sau' },
}
const TILE = 2688 / 756 // width of a looping strip (painting + its mirror), in screen heights
const SPEED = { sky: 0.06, sea: 0.22, track: 1 } // share of the train's speed

// A real photo when there is one, else the painted object of that milestone.
function Keepsake({ m }) {
  const photo = m.image && !resolveMedia(m.image).isPlaceholder
  return photo
    ? <span className="stop__photo"><MediaSlot id={m.image} compact /></span>
    : <span className="stop__prop"><MediaSlot id={`G15.${m.id}`} fit="contain" compact /></span>
}

function Sign({ m, lang }) {
  return (
    <div className="stop__sign">
      {m.date && <p className="stop__date">{m.date}</p>}
      <h3 className="stop__title">{t(m.title, lang)}</h3>
      <p className="stop__desc">{t(m.desc, lang)}</p>
    </div>
  )
}

export default function S07Timeline() {
  const wrap = useRef(null), stage = useRef(null)
  const { lang } = useLang()
  const reduced = useReducedMotion()
  const p = useSceneProgress(wrap)
  const [{ w, h }, setBox] = useState({ w: 1200, h: 800 })
  const ms = content.milestones, n = ms.length
  const { at, here, go } = useStops(wrap, p, n, { still: reduced, top: 1.1 })
  const glints = useMemo(() => Array.from({ length: 22 }, (_, i) => ({ left: `${(i * 37.7) % 100}%`, top: `${8 + ((i * 53) % 78)}%`, animationDelay: `${-((i * 0.73) % 4)}s`, '--s': 0.5 + ((i * 7) % 10) / 9 })), [])

  useEffect(() => {
    const measure = () => stage.current && setBox({ w: stage.current.clientWidth, h: stage.current.clientHeight })
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [reduced])

  if (reduced) {
    return (
      <div className="s07 s07--list">
        <h2 className="title-display s07__title">{t(C.title, lang)}</h2>
        <ol className="s07__list">{ms.map((m) => <li key={m.id} className="stop"><Keepsake m={m} /><Sign m={m} lang={lang} /></li>)}</ol>
      </div>
    )
  }

  const step = Math.max(380, Math.min(w * 0.58, 760))
  const rush = 4 * (at % 1) * (1 - (at % 1)) // 0 standing at a stop, 1 halfway between two
  const strip = (k) => ({ transform: `translate3d(${(-((at * step * SPEED[k]) % (TILE * h))).toFixed(1)}px, 0, 0)` })

  return (
    <div ref={wrap} className="s07" style={{ '--stops': n }}>
      <div ref={stage} className="s07__stage stage">
        <div className="coast" aria-hidden="true">
          <div className="coast__strip coast__strip--sky" style={strip('sky')}><i style={{ backgroundImage: `url(${resolveMedia('G16.sky').src})` }} /></div>
          <Birds className="coast__gulls" />
          <div className="coast__strip coast__strip--sea" style={strip('sea')}><i style={{ backgroundImage: `url(${resolveMedia('G16.sea').src})` }} /></div>
          <div className="coast__glints">{glints.map((g, i) => <span key={i} style={g} />)}</div>
        </div>

        <ol className="s07__stops">
          {ms.map((m, i) => {
            const d = i - at, near = clamp01(1 - Math.abs(d) * 1.25), pop = near * near * (3 - 2 * near)
            if (Math.abs(d) > 2.2) return <li key={m.id} className="sr-only">{m.date && `${m.date}: `}{t(m.title, lang)}. {t(m.desc, lang)}</li>
            return (
              <li key={m.id} className={`stop ${i === here ? 'is-here' : ''}`} style={{ '--pop': pop.toFixed(3), transform: `translate3d(calc(${(d * step).toFixed(1)}px - 50%), 0, 0)`, zIndex: 10 - Math.abs(i - here) }}>
                <span className="stop__posts" aria-hidden="true" />
                <div className="stop__body">
                  <Keepsake m={m} />
                  <Sign m={m} lang={lang} />
                </div>
              </li>
            )
          })}
        </ol>

        <div className="coast__strip coast__strip--track" style={strip('track')} aria-hidden="true"><i style={{ backgroundImage: `url(${resolveMedia('G16.track').src})` }} /></div>
        <div className="s07__train" style={{ transform: `translate3d(${(rush * 3).toFixed(2)}vw, 0, 0)`, '--rush': rush.toFixed(3) }} aria-hidden="true">
          <span className="s07__wind"><i /><i /><i /><i /></span>
          <div className="s07__car"><MediaSlot id="L1.train-wide" fit="contain" compact /></div>
        </div>

        <header className="s07__head">
          <h2 className="title-display s07__title">{t(C.title, lang)}</h2>
          <p className="s07__sub">{t(C.sub, lang)}</p>
        </header>
        <nav className="stopnav stopnav--long" aria-label={t(C.title, lang)}>
          <button type="button" onClick={() => go(-1)} disabled={here === 0} aria-label={t(C.prev, lang)}>‹</button>
          <ol aria-hidden="true">{ms.map((m, i) => <li key={m.id} className={i === here ? 'is-here' : i < here ? 'is-past' : ''} />)}</ol>
          <button type="button" onClick={() => go(1)} disabled={here === n - 1} aria-label={t(C.next, lang)}>›</button>
        </nav>
      </div>
    </div>
  )
}
