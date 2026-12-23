import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import S00Ticket from './S00Ticket.jsx'
import { assetsForScene, loadImage, preloadAll, slotUrls } from '../lib/preload.js'
import media from '../content/media.json'
import SceneCuts from '../components/SceneCuts.jsx'
import SceneMist from '../components/SceneMist.jsx'
import RouteMapNav from '../components/RouteMapNav.jsx'
import Placeholder from '../components/Placeholder.jsx'
import SoundToggle from '../components/SoundToggle.jsx'
import LangToggle from '../components/LangToggle.jsx'
import useReducedMotion from '../hooks/useReducedMotion.js'
import { CUTS, cutSpan } from '../lib/cuts.js'
import { initScroll, scrollToId, settleOn, ScrollTrigger } from '../lib/scroll.js'
import { hasWebGL } from '../lib/webgl.js'
import { SCENES, TUNNEL_SCENES } from './index.js'

const SCENE_IDS = SCENES.map((s) => s.id)
// The 3D award cards of S06 weigh about 3 MB of code: fetched one scene early, or the meadow stands empty on arrival.
const warmCards = () => Promise.all([import('@react-three/fiber'), import('../three/LanyardCards.jsx')]).catch(() => {})

function UnderConstruction({ scene }) {
  return (
    <div className="scene-wip">
      <Placeholder slot={{ id: scene.id, aspect: '16/9', alt: scene.label, need: { en: `Scene ${scene.id} — under construction`, vi: `Cảnh ${scene.id} — đang dựng`, ja: `シーン ${scene.id}：準備中` } }} />
    </div>
  )
}

export default function Journey() {
  const reduced = useReducedMotion()
  const [active, setActive] = useState('s01')
  const [loaded, setLoaded] = useState(0)
  const [boarding, setBoarding] = useState(() => !new URLSearchParams(location.search).has('noloader'))
  const finishBoarding = useCallback(() => setBoarding(false), [])

  useEffect(() => {
    // First screens: carriage + window posters + hero layers. Fonts too.
    const ids = ['G1.interior', 'V1.sky', 'V1.mid', 'V1.near', 'G2.sky', 'G2.far', 'G2.mid', 'G2.fore']
    const urls = slotUrls(ids)
    let n = 0
    const total = urls.length + 1
    const bump = () => setLoaded(Math.min(1, ++n / total))
    Promise.all([preloadAll(urls, bump), document.fonts?.ready]).then(() => setLoaded(1))
  }, [])

  // Lazy scenes change the page height after triggers were measured: re-measure (debounced).
  const main = useRef(null)
  useEffect(() => {
    let t = 0
    const ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => ScrollTrigger.refresh(), 120) })
    ro.observe(main.current)
    return () => { ro.disconnect(); clearTimeout(t) }
  }, [])

  useEffect(() => {
    document.documentElement.style.overflow = boarding ? 'hidden' : ''
  }, [boarding])

  useEffect(() => {
    const s = initScroll({ reducedMotion: reduced })
    const unsettle = settleOn(SCENE_IDS)
    const fetched = new Set()
    const mobile = window.matchMedia?.('(max-width: 767px)').matches ?? false
    const triggers = SCENES.map((sc, i) =>
      ScrollTrigger.create({
        trigger: `#${sc.id}`,
        // Handed over halfway through the opening.
        start: () => { const { in: len } = cutSpan(document.getElementById(sc.id)); return len ? `top+=${len / 2} top` : 'top center' },
        end: () => { const { out: len } = cutSpan(document.getElementById(sc.id)); return len ? `bottom-=${len / 2} bottom` : 'bottom center' },
        onToggle: (self) => self.isActive && setActive(sc.id),
        // Halfway through a scene, warm the cache for the next one.
        onUpdate: (self) => {
          const next = SCENES[i + 1]
          if (!next || fetched.has(next.id) || self.progress < 0.5) return
          fetched.add(next.id)
          if (next.id === 's05' && !mobile && !reduced && hasWebGL()) warmCards()
          assetsForScene(next.id, media.slots, { mobile }).forEach((u) => loadImage(u).catch(() => {}))
        },
      }),
    )
    return () => {
      triggers.forEach((tr) => tr.kill())
      unsettle()
      s.destroy()
    }
  }, [reduced])

  return (
    <>
      {boarding && <S00Ticket progress={loaded} onDone={finishBoarding} />}
      <div className="top-controls">
        <LangToggle />
        <SoundToggle />
      </div>
      <RouteMapNav
        stations={SCENES}
        activeId={active}
        theme={TUNNEL_SCENES.has(active) ? 'tunnel' : 'day'}
        onSelect={(id) => scrollToId(id, { reducedMotion: reduced })}
      />
      <main ref={main} className="journey">
        {SCENES.map((sc, i) => (
          <section key={sc.id} id={sc.id} data-scene={sc.id}
            className={reduced ? undefined : [CUTS[sc.id] && 'cut', CUTS[SCENES[i + 1]?.id] && 'cut-next'].filter(Boolean).join(' ')} aria-label={sc.label.en}>
            <Suspense fallback={null}>{sc.Component ? <sc.Component /> : <UnderConstruction scene={sc} />}</Suspense>
          </section>
        ))}
      </main>
      {!reduced && <SceneCuts ids={SCENE_IDS} />}
      <SceneMist ids={SCENE_IDS} />
    </>
  )
}
