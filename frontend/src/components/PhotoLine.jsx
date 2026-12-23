import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import useNarrow from '../hooks/useNarrow.js'
import { resolveMedia } from '../lib/media.js'
import { gsap } from '../lib/scroll.js'
import { isStill, leanAt, swing } from '../lib/swing.js'
import { t } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'

// Where the pegs sit across the carriage, in % of its width, and how each photo tilts.
const SPOTS = { 1: [50], 2: [33, 67], 3: [23, 50, 77], 4: [15.4, 38.5, 61.5, 84.6] }
const spotsFor = (n) => SPOTS[n] || Array.from({ length: n }, (_, i) => ((i + 0.5) / n) * 100)
const TILTS = [-2.4, 1.3, 2.5, -1.4]
// How far the rope hangs down at `u` of its width, as a share of its lowest point.
const sagAt = (u) => 4 * u * (1 - u)

// The photos of one place, each held by a wooden peg.
export function Prints({ photos, load = true, onOpen, className = '', ...rest }) {
  const { lang } = useLang()
  const spots = spotsFor(photos.length)
  return (
    <ul data-testid="photo-line" className={`prints ${className}`} data-n={photos.length} {...rest}>
      {photos.map((p, i) => {
        const m = resolveMedia(p.id)
        return (
          <li key={p.id} data-x={spots[i]} style={{ '--x': `${spots[i]}%`, '--tilt': `${TILTS[i % TILTS.length]}deg`, '--beat': `${5.2 + (i % 3) * 0.9}s` }}>
            <button type="button" className="print" onClick={() => onOpen(i)}>
              <span className="print__sway">
                <span className="print__card">
                  <span className="print__pic">{load && <img src={m.small || m.src} alt="" style={{ objectPosition: p.focus }} decoding="async" draggable="false" />}</span>
                  <span className="print__name">{t(p.name, lang)}</span>
                </span>
                <i className="print__peg" aria-hidden="true" />
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

// On a phone: one photo at a time, slid along sideways. The dots tell which one.
function Place({ set, on, load, narrow, onOpen, place }) {
  const [at, setAt] = useState(0)
  const n = set.photos.length
  const slide = (e) => {
    const el = e.currentTarget, step = (el.scrollWidth - el.clientWidth) / Math.max(1, n - 1)
    if (step > 0) setAt(Math.round(el.scrollLeft / step))
  }
  return (
    <div className="line__place" ref={place}>
      <Prints photos={set.photos} load={load} data-id={set.id} inert={!on} onOpen={onOpen} onScroll={narrow ? slide : undefined} />
      {narrow && n > 1 && <span className="line__dots" aria-hidden="true">{set.photos.map((p, i) => <i key={p.id} className={i === at ? 'is-on' : ''} />)}</span>}
    </div>
  )
}

// A rope across the carriage. `ref.current(at)` runs it along with the train: place i comes to rest at i + 1.
export default function PhotoLine({ ref, sets, here, activeId, onOpen }) {
  const narrow = useNarrow('(max-width: 767px)')
  const places = useRef([]), rope = useRef(null), twist = useRef(null)
  const run = useRef({ at: 0, last: 0, w: 1, sag: 0, ticking: false, swings: new Map() })

  useEffect(() => {
    const r = run.current
    const measure = () => { r.w = rope.current.clientWidth || 1; r.sag = rope.current.clientHeight }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  // The photos keep swinging for a while after the train has stopped.
  const step = useRef(null)
  useEffect(() => {
    const r = run.current
    step.current = (_, ms) => {
      const dt = Math.max(ms, 1) / 1000, lean = leanAt((r.at - r.last) / dt)
      r.last = r.at
      let busy = lean !== 0
      places.current.forEach((el, i) => {
        if (!el || Math.abs(i + 1 - r.at) >= 1.02) return
        el.querySelectorAll('.print').forEach((b, k) => {
          const s = swing(r.swings.get(b) || { a: 0, v: 0 }, lean, dt, 7 + ((i + k * 2) % 4) * 0.9)
          const still = !lean && isStill(s)
          r.swings.set(b, still ? { a: 0, v: 0 } : s)
          b.style.transform = still ? '' : `rotate(${s.a.toFixed(3)}deg)`
          busy ||= !still
        })
      })
      if (!busy) { gsap.ticker.remove(step.current); r.ticking = false }
    }
    const tick = step.current
    return () => { gsap.ticker.remove(tick); r.ticking = false }
  }, [])

  useImperativeHandle(ref, () => (at) => {
    const r = run.current
    places.current.forEach((el, i) => {
      if (!el) return
      const d = i + 1 - at, on = Math.abs(d) < 1.02
      el.style.visibility = on ? 'visible' : 'hidden'
      if (!on) return
      el.style.transform = `translate3d(${(d * 100).toFixed(2)}%, 0, 0)`
      // Every peg rides up and down with the rope it is clipped to.
      for (const li of el.firstChild.children) li.style.setProperty('--drop', `${(sagAt(li.dataset.x / 100 + d) * r.sag).toFixed(1)}px`)
    })
    twist.current.style.strokeDashoffset = ((at * r.w) % 11).toFixed(1)
    r.at = at
    if (at !== r.last && !r.ticking && step.current) { r.ticking = true; gsap.ticker.add(step.current) }
  }, [])

  return (
    <div className="line">
      <svg ref={rope} className="line__rope" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0 Q50 200 100 0" />
        <path ref={twist} d="M0 0 Q50 200 100 0" />
      </svg>
      {sets.map((set, i) => (
        <Place key={set.id} set={set} on={activeId === set.id} load={Math.abs(i + 1 - here) < 2} narrow={narrow}
          onOpen={(k) => onOpen(set, k)} place={(el) => { places.current[i] = el }} />
      ))}
    </div>
  )
}
