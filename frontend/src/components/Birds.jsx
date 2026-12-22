import { useEffect, useRef } from 'react'
import useInView from '../hooks/useInView.js'
import useReducedMotion from '../hooks/useReducedMotion.js'
import { gone, makeFlock, wing } from '../lib/birds.js'

function drawBird(ctx, x, y, s, lift, bank, dir) {
  ctx.save()
  ctx.translate(x, y - lift * s * 0.12)
  ctx.scale(dir, 1)
  ctx.rotate(bank)
  ctx.beginPath()
  ctx.ellipse(0, 0, s * 0.34, s * 0.085, -0.08, 0, 7)
  ctx.moveTo(-s * 0.28, 0); ctx.lineTo(-s * 0.55, -s * 0.07); ctx.lineTo(-s * 0.52, s * 0.07)
  for (const [side, k] of [[1, 1], [-1, 0.86]]) {
    const ex = side * s * 0.42, ey = -lift * s * 0.42 - s * 0.1, tx = side * s, ty = -lift * s * 0.72 + s * 0.06
    ctx.moveTo(s * 0.1, -s * 0.03)
    ctx.quadraticCurveTo(ex * 0.6, ey * k - s * 0.05, ex, ey * k)
    ctx.quadraticCurveTo(tx * 0.78, ey * k - s * 0.02, tx, ty * k)
    ctx.quadraticCurveTo(tx * 0.66, ey * k + s * 0.12, ex * 0.9, ey * k + s * 0.17)
    ctx.quadraticCurveTo(ex * 0.3, s * 0.08, -s * 0.12, s * 0.04)
  }
  ctx.fill()
  ctx.restore()
}

// Birds crossing the sky for as long as the scene is on screen: new flocks at random, from both sides,
// far ones small and hazy, near ones large and quick.
export default function Birds({ className = '' }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const visible = useInView(ref, { rootMargin: '0px' })
  useEffect(() => {
    const c = ref.current
    const ctx = c?.getContext?.('2d')
    if (!ctx || !visible || reduced) return
    let w = 0, h = 0, raf = 0, last = performance.now(), next = 0
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      w = c.clientWidth; h = c.clientHeight
      c.width = w * dpr; c.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    size()
    // Two flocks are already on their way, so the sky is never empty at first sight.
    let flocks = [0.3, 0.7].map((at) => ({ ...makeFlock(w, h), x: w * at }))
    const draw = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000), t = now / 1000
      last = now
      if (t > next && flocks.length < 6) {
        if (next) flocks.push(makeFlock(w, h))
        next = t + 1.4 + Math.random() * 4
      }
      ctx.clearRect(0, 0, w, h)
      flocks = flocks.filter((f) => !gone(f, w))
      for (const f of flocks) {
        f.x += f.dir * f.speed * dt
        f.y += (f.climb + Math.sin(t * 0.5 + f.wave) * 9) * dt
        const mix = (a, b) => Math.round(a + (b - a) * f.near)
        ctx.fillStyle = `rgba(${mix(96, 44)},${mix(112, 54)},${mix(142, 70)},${0.6 + f.near * 0.35})`
        for (const b of f.birds) {
          const wob = Math.sin(t * 0.9 + b.phase) * f.size * 0.5
          drawBird(ctx, f.x + f.dir * b.dx, f.y + b.dy + wob, f.size * b.scale, wing(t, b), -0.06 + Math.cos(t * 0.9 + b.phase) * 0.08, f.dir)
        }
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    window.addEventListener('resize', size)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', size) }
  }, [visible, reduced])
  return <canvas ref={ref} className={`birds ${className}`} aria-hidden="true" />
}
