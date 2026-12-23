import { useEffect, useRef } from 'react'
import meta from '../content/passengers.json'
import { PASSENGERS } from '../content/passengers.js'
import useNarrow from '../hooks/useNarrow.js'
import { actAt, cell, idleAt, nextGreeter } from '../lib/passengers.js'
import { t } from '../lib/i18n.js'
import SpeechBubble from './SpeechBubble.jsx'

// Portrait screens only see the middle of the carriage: three on the seat, two on the window ledge behind.
const PHONE = { shiba: [41.7, 82.4], cat: [50, 82.4], penguin: [57.6, 82.4], fox: [45.8, 65.5], robot: [54.2, 67.5] }
// Where the bubble sits: top of the drawing when the greeting is at its highest.
const HEAD = { shiba: 0.1, fox: 0.06, cat: 0.2, robot: 0.03, penguin: 0.05 }
const BIG = 1.12, SMALL = 0.64
const src = (id, move) => `/media/img/P1/${id}${move ? `-${move}` : ''}.webp`

export default function Passengers({ lang, reduced, active, picked, onPick }) {
  const narrow = useNarrow('(max-aspect-ratio: 135/100)')
  const root = useRef(null)
  const acts = useRef({}) // id -> time the greeting started
  const held = useRef(false)
  const greet = (id) => { if (!(performance.now() - (acts.current[id] ?? -1e9) < (meta[id].act / 10) * 1000)) acts.current[id] = performance.now() }

  useEffect(() => {
    if (reduced || !active) return
    const strips = {}
    const load = (id, move) => {
      const im = new Image()
      im.src = src(id, move)
      im.decode?.().then(() => { strips[`${id}-${move}`] = im }, () => {})
    }
    PASSENGERS.forEach((p) => load(p.id, 'idle'))
    const later = setTimeout(() => PASSENGERS.forEach((p) => load(p.id, 'act')), 900)
    const cv = PASSENGERS.map((p) => root.current.querySelector(`[data-who="${p.id}"] canvas`))
    const seen = []
    let raf = 0, last = -1, turn = performance.now() + 3200
    const draw = (now) => {
      raf = requestAnimationFrame(draw)
      if (now > turn) {
        turn = now + 4200 + Math.random() * 2600
        if (!held.current) { last = nextGreeter(last, PASSENGERS.length); greet(PASSENGERS[last].id) }
      }
      PASSENGERS.forEach(({ id }, i) => {
        const m = meta[id], g = cv[i]?.getContext?.('2d')
        if (!g) return
        const strip = strips[`${id}-act`]
        if (!strip && acts.current[id] != null) acts.current[id] = now // still loading: greet once it is there
        const t0 = acts.current[id]
        const greeting = t0 != null && strip ? actAt(now - t0, m.act) : null
        const im = greeting == null ? strips[`${id}-idle`] : strip
        if (!im) return
        const f = greeting ?? idleAt(now + i * 1370, m.idle), key = `${greeting != null}${f}`
        if (seen[i] === key) return
        seen[i] = key
        g.clearRect(0, 0, m.w, m.h)
        g.drawImage(im, ...cell(f, m), m.w, m.h, 0, 0, m.w, m.h)
        cv[i].parentElement.classList.add('is-live')
      })
    }
    raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); clearTimeout(later) }
  }, [reduced, active])

  const pick = (id) => { greet(id); onPick(id) }
  return (
    <ul ref={root} className="riders" aria-label={t({ en: 'Fellow passengers, touch one to hear more', vi: 'Các bạn đồng hành, chạm vào để nghe kể', ja: '同じ車両の仲間たち。タップすると話が聞けます' }, lang)}
      onPointerEnter={() => { held.current = true }} onPointerLeave={() => { held.current = false }}>
      {PASSENGERS.map((p) => {
        const m = meta[p.id], z = narrow ? SMALL : BIG
        const mid = narrow ? PHONE[p.id][0] : m.left + m.width * m.mid, base = narrow ? PHONE[p.id][1] : m.base
        return (
          <li key={p.id} data-who={p.id} className={`rider ${picked === p.id ? 'is-on' : ''}`}
            style={{ left: `${mid}%`, top: `${base}%`, width: `${m.width * z}%`, '--mid': `${-m.mid * 100}%`, '--foot': `${m.foot * 100}%`, zIndex: picked === p.id ? 5 : narrow && base < 70 ? 0 : 1 }}>
            {p.id === 'penguin' && !narrow && <img className="rider__case" src="/media/img/P1/case.webp" alt="" />}
            <button type="button" className="rider__body" aria-label={t(p.name, lang)} aria-expanded={picked === p.id}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') pick(p.id) }} onFocus={() => pick(p.id)} onClick={() => { acts.current[p.id] = undefined; pick(p.id) }}>
              <img src={src(p.id)} alt="" width={m.w} height={m.h} />
              <canvas width={m.w} height={m.h} aria-hidden="true" />
            </button>
            {picked === p.id && <SpeechBubble who={p} lang={lang} reduced={reduced} mid={m.mid} top={HEAD[p.id]} />}
          </li>
        )
      })}
    </ul>
  )
}
