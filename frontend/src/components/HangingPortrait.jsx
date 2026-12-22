import { useEffect, useRef, useState } from 'react'
import MediaSlot from './MediaSlot.jsx'
import useInView from '../hooks/useInView.js'
import useReducedMotion from '../hooks/useReducedMotion.js'

const REST = -3 // degrees

// A polaroid pegged to a string. Drag it and it swings back, move over it and it tilts, click it to turn it over.
export default function HangingPortrait({ slot, name, sub, back, hint }) {
  const root = useRef(null), card = useRef(null), thread = useRef(null)
  const [flipped, setFlipped] = useState(false)
  const reduced = useReducedMotion()
  const visible = useInView(root, { rootMargin: '0px' })
  const s = useRef({ x: 0, y: 0, vx: 0, vy: 0, a: REST, va: 0, tx: 0, ty: 0, tiltX: 0, tiltY: 0, grab: null, spin: 0 })
  const side = useRef(0)
  useEffect(() => { side.current = flipped ? 180 : 0 }, [flipped])

  useEffect(() => {
    if (!visible || reduced) return
    let raf = 0, last = performance.now()
    const tick = (now) => {
      const q = s.current, dt = Math.min(0.03, (now - last) / 1000)
      last = now
      if (q.grab) {
        const nx = q.grab.x, ny = q.grab.y
        q.vx = (nx - q.x) / Math.max(dt, 0.008) * 0.5; q.vy = (ny - q.y) / Math.max(dt, 0.008) * 0.5
        q.x += (nx - q.x) * 0.45; q.y += (ny - q.y) * 0.45
      } else {
        const wind = Math.sin(now / 1300) * 16 + Math.sin(now / 710) * 9
        q.vx += (-70 * q.x - 3.2 * q.vx + wind) * dt; q.vy += (-120 * q.y - 6 * q.vy) * dt
        q.x += q.vx * dt; q.y += q.vy * dt
      }
      const lean = REST + Math.max(-28, Math.min(28, q.x * 0.09 - q.vx * 0.02))
      q.va += (60 * (lean - q.a) - 6 * q.va) * dt; q.a += q.va * dt
      q.tiltX += (q.tx - q.tiltX) * 0.14; q.tiltY += (q.ty - q.tiltY) * 0.14
      q.spin += (side.current - q.spin) * Math.min(1, dt * 8)
      if (!card.current || !thread.current) return // one last frame can still fire while React takes the card away
      card.current.style.transform = `translate3d(${q.x.toFixed(2)}px, ${q.y.toFixed(2)}px, 0) rotateZ(${q.a.toFixed(2)}deg) rotateX(${q.tiltX.toFixed(2)}deg) rotateY(${(q.tiltY + q.spin).toFixed(2)}deg)`
      thread.current.setAttribute('d', `M0 -400 Q ${(q.x * 0.25).toFixed(1)} ${(-190 + q.y * 0.4).toFixed(1)} ${q.x.toFixed(1)} ${(q.y + 6).toFixed(1)}`)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [visible, reduced])

  const down = (e) => {
    if (e.button) return
    const q = s.current, from = { x: e.clientX - q.x, y: e.clientY - q.y }, start = [e.clientX, e.clientY]
    let moved = false
    const move = (ev) => {
      if (!moved && Math.hypot(ev.clientX - start[0], ev.clientY - start[1]) < 6) return
      moved = true
      q.grab = { x: ev.clientX - from.x, y: ev.clientY - from.y }
    }
    const up = (ev) => {
      q.grab = null
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up)
      if (!moved && ev.type === 'pointerup') setFlipped((f) => !f)
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
  }
  const hover = (e) => {
    const r = root.current.getBoundingClientRect(), q = s.current
    q.ty = ((e.clientX - r.left) / r.width - 0.5) * 26; q.tx = -((e.clientY - r.top) / r.height - 0.5) * 20
    card.current.style.setProperty('--gx', `${((e.clientX - r.left) / r.width) * 100}%`)
    card.current.style.setProperty('--gy', `${((e.clientY - r.top) / r.height) * 100}%`)
  }
  const leave = () => { s.current.tx = 0; s.current.ty = 0 }

  return (
    <div ref={root} className="hang">
      <svg className="hang__thread" aria-hidden="true"><path ref={thread} d="M0 -400 L0 6" /></svg>
      <button ref={card} type="button" className={`hang__card ${reduced && flipped ? 'is-back' : ''}`} style={{ transform: `rotate(${REST}deg)` }}
        aria-pressed={flipped} aria-label={hint} title={hint}
        onPointerDown={down} onPointerMove={hover} onPointerLeave={leave}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFlipped((f) => !f) } }}>
        <span className="hang__peg" aria-hidden="true" />
        <span className="hang__side hang__side--front">
          <MediaSlot id={slot} />
          <span className="hang__name">{name}</span>
          <span className="hang__sub">{sub}</span>
        </span>
        <span className="hang__side hang__side--back">{back}</span>
      </button>
    </div>
  )
}
