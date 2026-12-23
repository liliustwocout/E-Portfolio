import { useEffect, useRef, useState } from 'react'
import useCardFonts from '../hooks/useCardFonts.js'
import { CARD_H, CARD_W, drawCardFace } from '../lib/cardFace.js'
import { CARD_STEP, VISIBLE, hookPoint, slideSteps, stringWidth } from '../lib/layout.js'

const ROPE_TOP = 0.15, CORD = 0.15 // lantern string and cord length, as shares of the stage height
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))

function Face({ award, lang, side }) {
  const ref = useRef(null)
  const fonts = useCardFonts(award, lang)
  useEffect(() => { drawCardFace(ref.current.getContext('2d'), award, lang, side) }, [award, lang, side, fonts])
  return <canvas ref={ref} className={`award__face award__face--${side}`} width={CARD_W} height={CARD_H} />
}

// The award cards of LanyardCards without WebGL: same place, same faces; each one is a pendulum on a springy cord.
export default function HangingCards({ awards, lang, progress, lanterns, held }) {
  const box = useRef(null), row = useRef(null)
  const [{ w, h }, setSize] = useState({ w: 0, h: 0 })
  const [flipped, setFlipped] = useState({})
  const swing = useRef([])

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(box.current)
    return () => ro.disconnect()
  }, [])

  const cw = Math.min((h * 0.5 * CARD_W) / CARD_H, w * 0.25), ch = (cw * CARD_H) / CARD_W
  const hooks = awards.map((_, i) => { const p = hookPoint(i, w); return { x: p.x, y: h * ROPE_TOP + p.y } })
  const from = hooks[0].x + (w * CARD_STEP * (Math.min(VISIBLE, awards.length) - 1)) / 2 + w * 0.02 - w / 2
  const travel = w * CARD_STEP * slideSteps(awards.length)
  const sw = stringWidth(w)

  useEffect(() => {
    if (!w) return
    const els = [...row.current.querySelectorAll('.award')], L = h * CORD
    let raf = 0, last = performance.now(), was = null
    const tick = (now) => {
      const dt = clamp((now - last) / 1000, 0.001, 0.033); last = now
      const left = from + progress.current * travel
      const push = clamp(((was === null ? 0 : left - was) / dt / w) * 9, -14, 14); was = left
      row.current.style.transform = `translate3d(${(-left).toFixed(2)}px, 0, 0)`
      els.forEach((el, i) => {
        const q = (swing.current[i] ||= { a: 0, va: 0, s: 0, vs: 0, r: 0, vr: 0, grab: null })
        if (q.grab) {
          // Follows the pointer; past its length the cord gives a little, then holds.
          const dx = q.grab.x, dy = q.grab.y, len = Math.hypot(dx, dy) || 1, k = len > L ? (L + cw * (1 - Math.exp(-(len - L) / cw))) / len : 1
          let to = Math.atan2(dx, dy) - q.a; to = Math.atan2(Math.sin(to), Math.cos(to))
          const da = to * Math.min(1, dt * 22), ds = (len * k - L - q.s) * Math.min(1, dt * 22)
          q.a += da; q.s += ds; q.va += (da / dt - q.va) * 0.35; q.vs += (ds / dt - q.vs) * 0.35
        } else {
          q.va += (-38 * Math.sin(q.a) - 1.7 * q.va + push + Math.sin(now / 1100 + i * 1.3) * 0.9) * dt; q.a += clamp(q.va, -12, 12) * dt
          q.vs += (-170 * q.s - 9 * q.vs) * dt; q.s += q.vs * dt
        }
        q.vr += (90 * (-q.a * (q.grab ? 0.6 : 1) - q.r) - 8 * q.vr) * dt; q.r += q.vr * dt
        const len = L + q.s
        el.firstChild.style.transform = `rotate(${(-q.a).toFixed(4)}rad) scaleY(${(len / L).toFixed(4)})`
        el.lastChild.style.transform = `translate3d(${(Math.sin(q.a) * len - cw / 2).toFixed(2)}px, ${(Math.cos(q.a) * len).toFixed(2)}px, 0) rotate(${q.r.toFixed(4)}rad)`
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [w, h, cw, from, travel, progress])

  const take = (e, i, id) => {
    if (e.button) return
    held.current = true
    const q = swing.current[i], len = h * CORD + q.s, x0 = Math.sin(q.a) * len, y0 = Math.cos(q.a) * len, sx = e.clientX, sy = e.clientY
    let moved = false
    const move = (ev) => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy
      if (!moved && Math.hypot(dx, dy) < 6) return
      moved = true
      q.grab = { x: x0 + dx, y: y0 + dy }
    }
    const up = (ev) => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up)
      held.current = false; q.grab = null
      if (!moved && ev.type === 'pointerup') setFlipped((f) => ({ ...f, [id]: !f[id] }))
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
  }

  return (
    <div ref={box} className="hangs" aria-hidden="true">
      <div ref={row} className="hangs__row">
        {w > 0 && lanterns && Array.from({ length: Math.ceil((from + travel + w) / sw) + 1 }, (_, i) => (
          <img key={i} src={lanterns} alt="" draggable="false" style={{ left: (i - 1) * sw, top: h * ROPE_TOP, width: sw }} />
        ))}
        {w > 0 && awards.map((a, i) => (
          <div key={a.id} className="award" style={{ left: hooks[i].x, top: hooks[i].y }}>
            <span className="award__cord" style={{ height: h * CORD }} />
            <div className="award__card" style={{ width: cw, height: ch }} onPointerDown={(e) => take(e, i, a.id)}>
              <span className="award__clip" />
              <div className={`award__turn ${flipped[a.id] ? 'is-back' : ''}`}><Face award={a} lang={lang} side="front" /><Face award={a} lang={lang} side="back" /></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
