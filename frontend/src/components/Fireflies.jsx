import { useEffect, useRef } from 'react'
import useReducedMotion from '../hooks/useReducedMotion.js'
import useInView from '../hooks/useInView.js'

// 2D canvas of drifting fireflies that lean toward the pointer.
export default function Fireflies({ count = 40, className = '' }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const visible = useInView(ref, { rootMargin: '0px' })
  useEffect(() => {
    const c = ref.current
    const ctx = c?.getContext?.('2d')
    if (!ctx || !visible) return
    let w = 0, h = 0, raf = 0
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const mouse = { x: -1e4, y: -1e4 }
    const flies = Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random(), vx: 0, vy: 0, ph: Math.random() * 6.28, r: 1.2 + Math.random() * 2 }))
    const size = () => { const b = c.getBoundingClientRect(); w = b.width; h = b.height; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0) }
    const move = (e) => { const b = c.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top }
    const draw = (time) => {
      ctx.clearRect(0, 0, w, h)
      for (const f of flies) {
        if (!reduced) {
          const px = f.x * w, py = f.y * h
          const dx = mouse.x - px, dy = mouse.y - py, d = Math.hypot(dx, dy)
          if (d < 220) { f.vx += (dx / d) * 0.015; f.vy += (dy / d) * 0.015 }
          f.vx += Math.sin(time / 900 + f.ph) * 0.004; f.vy += Math.cos(time / 1100 + f.ph) * 0.004
          f.vx *= 0.94; f.vy *= 0.94
          f.x = (f.x + f.vx / w * 4 + 1) % 1; f.y = (f.y + f.vy / h * 4 + 1) % 1
        }
        const glow = reduced ? 0.8 : 0.45 + 0.55 * Math.abs(Math.sin(time / 700 + f.ph))
        const g = ctx.createRadialGradient(f.x * w, f.y * h, 0, f.x * w, f.y * h, f.r * 6)
        g.addColorStop(0, `rgba(255,240,160,${glow})`); g.addColorStop(1, 'rgba(255,220,120,0)')
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x * w, f.y * h, f.r * 6, 0, Math.PI * 2); ctx.fill()
      }
      if (!reduced) raf = requestAnimationFrame(draw)
    }
    size(); draw(0)
    window.addEventListener('resize', size)
    window.addEventListener('pointermove', move)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', size); window.removeEventListener('pointermove', move) }
  }, [count, reduced, visible])
  return <canvas ref={ref} className={`fireflies ${className}`} aria-hidden="true" />
}
