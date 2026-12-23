import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AwardCard2D } from '../components/AwardCardFace.jsx'
import MediaSlot from '../components/MediaSlot.jsx'
import HangingCards from '../components/HangingCards.jsx'
import useInView from '../hooks/useInView.js'
import useReducedMotion from '../hooks/useReducedMotion.js'
import useWebGL from '../hooks/useWebGL.js'
import useSlide from '../hooks/useSlide.js'
import { content } from '../content/index.js'
import { hasWebGL } from '../lib/webgl.js'
import { CARD_STEP, VISIBLE, slideSteps } from '../lib/layout.js'
import { resolveMedia } from '../lib/media.js'
import { t } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'

const Canvas = lazy(() => import('@react-three/fiber').then((m) => ({ default: m.Canvas })))
const LanyardCards = lazy(() => import('../three/LanyardCards.jsx'))

const C = {
  title: { en: 'Festival of awards', vi: 'Lễ hội giải thưởng', ja: '受賞のお祭り' },
  hint: { en: 'Pull a card to swing it, click to flip it. Swipe sideways for more', vi: 'Kéo thẻ để đung đưa, bấm để lật. Lướt ngang để xem tiếp', ja: 'カードは引くと揺れ、クリックで裏返ります。横にスワイプで続きへ' },
  prev: { en: 'Previous card', vi: 'Thẻ trước', ja: '前のカード' },
  next: { en: 'Next card', vi: 'Thẻ sau', ja: '次のカード' },
  hint2: { en: 'Tap a card to flip it', vi: 'Chạm vào thẻ để lật', ja: 'カードをタップすると裏返ります' },
}

function useWide() {
  const q = '(min-width: 768px)'
  const [wide, setWide] = useState(() => window.matchMedia?.(q).matches ?? true)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setWide(mq.matches)
    mq.addEventListener?.('change', on)
    return () => mq.removeEventListener?.('change', on)
  }, [])
  return wide
}

export default function S06Awards() {
  const { lang } = useLang()
  const reduced = useReducedMotion()
  const wide = useWide()
  const stage = useRef(null)
  const near = useInView(stage, { rootMargin: '30% 0px' })
  const awards = content.awards
  const steps = slideSteps(awards.length)
  const staged = wide && !reduced
  const gl = useWebGL()
  const [losses, setLosses] = useState(0) // times the browser switched the 3D canvas off
  const hasPlate = !resolveMedia('G6.sky').isPlaceholder
  const lanterns = resolveMedia('G6.lanterns').src
  const progress = useRef(0)
  const held = useRef(false)
  const sky = useRef(null)
  const cardWidth = useCallback(() => CARD_STEP * stage.current.clientWidth, [])
  const draw = (v) => {
    progress.current = steps ? v / steps : 0
    if (sky.current) sky.current.style.transform = `translateX(${(-progress.current * 9).toFixed(3)}%)`
  }
  const { step, go, onPointerDown, onKeyDown } = useSlide(stage, { steps, cardWidth, draw, held, on: staged })

  const scene = useMemo(() => near && (!gl || losses > 1 || !hasWebGL({ fresh: true }) ? (
    <HangingCards awards={awards} lang={lang} progress={progress} lanterns={lanterns} held={held} />
  ) : (
    <Suspense fallback={null}>
      <Canvas key={losses} onCreated={({ gl: r }) => r.domElement.addEventListener('webglcontextlost', () => { if (r.domElement.isConnected) setLosses((n) => n + 1) })}
        camera={{ position: [0, 0, 8], fov: 30 }} dpr={[1, 2]} gl={{ alpha: true, antialias: true }}>
        <Suspense fallback={null}>
          <LanyardCards awards={awards} lang={lang} progress={progress} lanterns={lanterns} held={held} />
        </Suspense>
      </Canvas>
    </Suspense>
  )), [near, awards, lang, lanterns, gl, losses])

  const backdrop = (
    <>
      <div className="s06__flash" aria-hidden="true" />
      <div ref={sky} className="s06__sky" aria-hidden="true" style={staged ? { width: '110%' } : undefined}>
        {hasPlate && <MediaSlot id="G6.sky" />}
      </div>
    </>
  )
  const header = (
    <header className="s06__head">
      <h2 className="title-display s06__title">{t(C.title, lang)}</h2>
      <p className="s06__hint">{t(staged ? C.hint : C.hint2, lang)}</p>
    </header>
  )

  if (!staged) {
    return (
      <div className="s06 s06--grid">
        {backdrop}
        {header}
        <div className="s06__grid">{awards.map((a) => <AwardCard2D key={a.id} award={a} />)}</div>
        {!hasPlate && <div className="s06__field" aria-hidden="true" />}
      </div>
    )
  }
  return (
    // One screen, plus a short stay before the next scene starts to open.
    <div className="s06" style={{ height: 'calc(140vh + var(--in, 0vh) + var(--out, 0vh))' }} onKeyDown={onKeyDown}>
      <div className="s06__stage stage">
        {backdrop}
        {header}
        <div ref={stage} className="s06__canvas" onPointerDown={onPointerDown}>{scene}</div>
        <nav className="s06__nav" aria-label={t(C.title, lang)}>
          <button type="button" onClick={() => go(-1)} disabled={step === 0} aria-label={t(C.prev, lang)}>‹</button>
          <span>{step + 1}–{Math.min(step + VISIBLE, awards.length)} / {awards.length}</span>
          <button type="button" onClick={() => go(1)} disabled={step >= steps} aria-label={t(C.next, lang)}>›</button>
        </nav>
        <ul className="sr-only">
          {awards.map((a) => <li key={a.id}>{t(a.title, lang)} — {t(a.org, lang)}, {a.date}. {t(a.summary, lang)}</li>)}
        </ul>
      </div>
    </div>
  )
}
