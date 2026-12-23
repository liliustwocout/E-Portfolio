import { Suspense, lazy, memo, useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import MediaSlot from '../components/MediaSlot.jsx'
import SplitFlapBoard from '../components/SplitFlapBoard.jsx'
import useStops from '../hooks/useStops.js'
import useReducedMotion from '../hooks/useReducedMotion.js'
import { content } from '../content/index.js'
import { resolveMedia } from '../lib/media.js'
import { clamp01 } from '../lib/scroll.js'
import { cardPose } from '../lib/stops.js'
import { t } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'

const ProjectDetail = lazy(() => import('./ProjectDetail.jsx'))

const C = {
  title: { en: 'Platform · Projects', vi: 'Sân ga · Dự án', ja: 'ホーム · プロジェクト' },
  board: { en: 'Departures', vi: 'Giờ tàu chạy', ja: '発車時刻' },
  train: { en: 'Train', vi: 'Tàu', ja: '列車' },
  pl: { en: 'Pl.', vi: 'Ga', ja: '番線' },
  status: { en: 'Status', vi: 'Trạng thái', ja: '状況' },
  local: { en: 'Local trains', vi: 'Tàu địa phương', ja: '各駅停車' },
  localSub: { en: 'Smaller builds, each with its own stop', vi: 'Những dự án nhỏ hơn, mỗi cái một bến', ja: '小さな作品たち。それぞれに停まる駅があります' },
  more: { en: 'Open project', vi: 'Xem dự án', ja: 'プロジェクトを見る' },
  platform: { en: 'Platform', vi: 'Sân ga', ja: 'ホーム' },
  prev: { en: 'Previous stop', vi: 'Điểm trước', ja: '前の駅' },
  next: { en: 'Next stop', vi: 'Điểm sau', ja: '次の駅' },
}
const startOf = (period) => (period && period !== 'TODO' ? period.split('–')[0].trim() : '—')

function useProjectHash() {
  const read = () => (location.hash.startsWith('#p/') ? decodeURIComponent(location.hash.slice(3)) : null)
  const [id, setId] = useState(read)
  useEffect(() => {
    const on = () => setId(read())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return id
}

// A real screenshot when there is one, else the painting of the project.
function Picture({ project }) {
  const real = [project.media?.poster, ...(project.media?.images || [])].find((id) => id && !resolveMedia(id).isPlaceholder)
  return <MediaSlot id={real || `G13.${project.id}`} compact />
}

// The walk through the station, frame by frame. The only part of the scene React redraws while the page moves.
function Walk({ steer }) {
  const [at, setAt] = useState(0)
  useEffect(() => { steer.current = setAt; return () => { steer.current = null } }, [steer])
  return <div className="s05__walk" aria-hidden="true"><MediaSlot id="V5.subway" progress={at} /></div>
}

const ProjectCard = memo(function ProjectCard({ project: p, index, lang, onOpen }) {
  return (
    <article className="pcard" aria-labelledby={`plat-${p.id}`}>
      <div className="pcard__pic"><Picture project={p} /></div>
      <div className="pcard__text">
        <p className="pcard__no"><span>{t(C.platform, lang)}</span><b>{index + 1}</b></p>
        <h3 id={`plat-${p.id}`} className="pcard__name title-display">{t(p.title, lang)}</h3>
        <p className="pcard__tag">{t(p.tagline, lang)}</p>
        {p.badge && <p className="pcard__badge">{t(p.badge, lang)}</p>}
        <p className="pcard__chips">{(p.stack || []).slice(0, 5).map((s) => <span key={s}>{s}</span>)}</p>
        <button type="button" className="btn btn--primary" onClick={() => onOpen(p.id)}>{t(C.more, lang)}</button>
      </div>
    </article>
  )
})

const Board = memo(function Board({ projects, lang, onOpen }) {
  return (
    <div className="s05__board">
      <h2 className="title-display s05__title">{t(C.title, lang)}</h2>
      <SplitFlapBoard
        heading={[C.board, C.train, C.pl, C.status].map((h) => t(h, lang))}
        rows={projects.map((x, i) => ({
          id: x.id, time: startOf(x.period), title: t(x.title, 'en'), label: t(x.title, lang),
          platform: String(i + 1).padStart(2, '0'), status: /present/i.test(x.period || '') ? 'ON TIME' : 'ARRIVED',
        }))}
        onSelect={(i) => onOpen(projects[i].id)}
      />
    </div>
  )
})

// `--spread` (0 = stacked, 1 = dealt out) is set by the scene around it.
const LocalFan = memo(function LocalFan({ projects, lang, onOpen }) {
  const mid = (projects.length - 1) / 2
  return (
    <section className="fan" aria-labelledby="local-t">
      <h3 id="local-t" className="fan__title title-display">{t(C.local, lang)}</h3>
      <p className="fan__sub">{t(C.localSub, lang)}</p>
      <div className="fan__row">
        {projects.map((p, i) => (
          <button key={p.id} type="button" className="fan__card" style={{ '--k': i - mid, '--ak': Math.abs(i - mid) }} onClick={() => onOpen(p.id)}>
            <span className="fan__pic"><Picture project={p} /></span>
            <span className="fan__name">{t(p.title, lang)}</span>
            <span className="fan__tag">{t(p.tagline, lang)}</span>
          </button>
        ))}
      </div>
    </section>
  )
})

const SHOWN = content.projects.filter((x) => x.show)
const FEATURED = SHOWN.filter((x) => x.featured), LOCAL = SHOWN.filter((x) => !x.featured)
const BOARD = [...FEATURED, ...LOCAL]

export default function S05Platform() {
  const wrap = useRef(null), space = useRef(null)
  const { lang } = useLang()
  const reduced = useReducedMotion()
  const openId = useProjectHash()
  const open = useCallback((id) => { location.hash = `p/${id}` }, [])
  const close = useCallback(() => { history.replaceState(null, '', '#s05'); window.dispatchEvent(new HashChangeEvent('hashchange')) }, [])
  const openProject = BOARD.find((x) => x.id === openId)

  const count = FEATURED.length + 2 // the board, the big projects, the fan of small ones
  const cards = useRef([]), walk = useRef(null)
  const draw = (at) => {
    walk.current?.(at / (count - 1))
    cards.current.forEach((el, i) => {
      if (!el) return
      const d = i - at, pose = cardPose(d), on = pose.opacity > 0
      el.style.visibility = on ? 'visible' : 'hidden'
      if (!on) return
      el.style.opacity = pose.opacity
      el.style.setProperty('--haze', pose.haze.toFixed(3))
      if (i === count - 1) el.style.setProperty('--spread', clamp01(1 - Math.abs(d) * 1.15).toFixed(3))
      el.style.transform = `translate(-50%, -50%) translate3d(calc(var(--qx) * ${pose.x.toFixed(4)}), calc(var(--qy) * ${pose.y.toFixed(4)}), ${pose.z.toFixed(1)}px) rotateY(${pose.turn.toFixed(2)}deg)`
    })
  }
  const { here, go } = useStops(wrap, count, { still: reduced, draw })

  // The whole space leans a little towards the pointer, so the layers of a card slide over each other.
  useEffect(() => {
    if (reduced) return
    let raf = 0
    const move = (e) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        space.current?.style.setProperty('--mx', (e.clientX / window.innerWidth - 0.5).toFixed(3))
        space.current?.style.setProperty('--my', (e.clientY / window.innerHeight - 0.5).toFixed(3))
      })
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf) }
  }, [reduced])

  const items = [
    { id: 'board', node: <Board projects={BOARD} lang={lang} onOpen={open} /> },
    ...FEATURED.map((x, i) => ({ id: x.id, node: <ProjectCard project={x} index={i} lang={lang} onOpen={open} /> })),
    { id: 'local', wide: true, node: <LocalFan projects={LOCAL} lang={lang} onOpen={open} /> },
  ]
  // On the body: a scene is clipped to its own stretch of the page, so a link straight to a project would open unseen.
  const detail = openProject && createPortal(<Suspense fallback={null}><ProjectDetail project={openProject} onClose={close} /></Suspense>, document.body)

  if (reduced) {
    return (
      <div className="s05 s05--still">
        {items.map((x) => <div key={x.id} className="s05__still" style={{ '--spread': 1 }}>{x.node}</div>)}
        {detail}
      </div>
    )
  }
  return (
    <div ref={wrap} className="s05" style={{ '--stops': count }}>
      <div className="s05__stage stage">
        <Walk steer={walk} />
        <div ref={space} className="s05__space">
          {items.map((x, i) => {
            // Far ones are not built yet; `draw` hides whatever is not in sight.
            if (i - here > 3 || here - i > 1) return null
            return (
              <div key={x.id} ref={(el) => { cards.current[i] = el }} className={`ride ${x.wide ? 'ride--wide' : ''} ${i === here ? 'is-here' : ''}`} inert={i !== here} style={{ zIndex: 50 - i }}>
                <div className="ride__body">{x.node}</div>
              </div>
            )
          })}
        </div>
        <nav className="stopnav" aria-label={t(C.title, lang)}>
          <button type="button" onClick={() => go(-1)} disabled={here === 0} aria-label={t(C.prev, lang)}>‹</button>
          <ol aria-hidden="true">{items.map((x, i) => <li key={x.id} className={i === here ? 'is-here' : i < here ? 'is-past' : ''} />)}</ol>
          <button type="button" onClick={() => go(1)} disabled={here === count - 1} aria-label={t(C.next, lang)}>›</button>
        </nav>
      </div>
      {detail}
    </div>
  )
}
