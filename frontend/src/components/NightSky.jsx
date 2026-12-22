import { useEffect, useRef } from 'react'
import useInView from '../hooks/useInView.js'
import useReducedMotion from '../hooks/useReducedMotion.js'
import { burn, makeMeteor, makeStars } from '../lib/night.js'

// Twinkling stars and shooting stars; `night` 0–1 fades them in. Clicking anywhere on `target` sends one off from there.
export default function NightSky({ night, target }) {
  const ref = useRef(null), level = useRef(night)
  const reduced = useReducedMotion()
  const visible = useInView(ref, { rootMargin: '0px' })
  useEffect(() => { level.current = night }, [night])
  useEffect(() => {
    const c = ref.current, ctx = c?.getContext?.('2d')
    if (!ctx || !visible || reduced) return
    let w = 0, h = 0, raf = 0, last = performance.now(), next = last / 1000 + 1.5, meteors = [], blank = false
    const stars = makeStars(90)
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      w = c.clientWidth; h = c.clientHeight; c.width = w * dpr; c.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const send = (e) => {
      if (level.current < 0.35 || e.target.closest('a, button')) return
      const b = c.getBoundingClientRect()
      for (let i = 0; i < 3; i++) meteors.push({ ...makeMeteor(w, h, { x: e.clientX - b.left + i * 26, y: e.clientY - b.top - i * 22 }), age: -i * 0.12 })
    }
    const draw = (now) => {
      raf = requestAnimationFrame(draw)
      const dt = Math.min(0.05, (now - last) / 1000), t = now / 1000, n = level.current
      last = now
      if (n < 0.02) { if (!blank) ctx.clearRect(0, 0, w, h); blank = true; return }
      blank = false
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#fffbe6'
      for (const s of stars) {
        ctx.globalAlpha = n * (0.25 + 0.75 * Math.sin(t * s.pace + s.phase) ** 2)
        ctx.beginPath(); ctx.arc(s.x * w, s.y * h, s.size, 0, 7); ctx.fill()
      }
      if (t > next && n > 0.35) { meteors.push(makeMeteor(w, h)); next = t + 2.2 + Math.random() * 4.5 }
      meteors = meteors.filter((m) => m.age < m.life)
      for (const m of meteors) {
        m.age += dt
        if (m.age < 0) continue
        m.x += m.vx * dt; m.y += m.vy * dt
        const v = Math.hypot(m.vx, m.vy), tx = m.x - (m.vx / v) * m.tail, ty = m.y - (m.vy / v) * m.tail
        const g = ctx.createLinearGradient(m.x, m.y, tx, ty)
        g.addColorStop(0, 'rgba(255,252,230,1)'); g.addColorStop(0.3, 'rgba(200,225,255,.6)'); g.addColorStop(1, 'rgba(160,200,255,0)')
        ctx.globalAlpha = n * burn(m); ctx.strokeStyle = g; ctx.lineWidth = 2.6; ctx.lineCap = 'round'
        ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(tx, ty); ctx.stroke()
        ctx.beginPath(); ctx.arc(m.x, m.y, 2.6, 0, 7); ctx.fill()
      }
      ctx.globalAlpha = 1
    }
    size()
    raf = requestAnimationFrame(draw)
    const node = target?.current
    window.addEventListener('resize', size)
    node?.addEventListener('click', send)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', size); node?.removeEventListener('click', send) }
  }, [visible, reduced, target])
  return <canvas ref={ref} className="nightsky" aria-hidden="true" />
}
