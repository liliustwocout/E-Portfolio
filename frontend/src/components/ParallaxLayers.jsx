import { useEffect, useRef } from 'react'
import useReducedMotion from '../hooks/useReducedMotion.js'
import MediaSlot from './MediaSlot.jsx'

// layers: [{ slot, depth (0 far … 1 near), className?, node? }] — node replaces the slot image.
export default function ParallaxLayers({ layers, scrollProgress = 0, className = '', children }) {
  const reduced = useReducedMotion()
  const root = useRef(null)
  const pointer = useRef({ x: 0, y: 0 })
  const raf = useRef(0)

  useEffect(() => {
    if (reduced) return
    const els = [...root.current.querySelectorAll('[data-depth]')]
    const apply = () => {
      raf.current = 0
      for (const el of els) {
        const d = Number(el.dataset.depth)
        const x = pointer.current.x * d * 20
        const y = pointer.current.y * d * 12 + d * scrollProgress * -120
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`
      }
    }
    const onMove = (e) => {
      pointer.current = { x: e.clientX / window.innerWidth - 0.5, y: e.clientY / window.innerHeight - 0.5 }
      if (!raf.current) raf.current = requestAnimationFrame(apply)
    }
    apply()
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf.current)
    }
  }, [reduced, scrollProgress])

  return (
    <div ref={root} className={`parallax ${className}`}>
      {layers.map((l, i) => (
        <div
          key={l.slot || i}
          className={`parallax__layer ${l.className || ''}`}
          data-depth={l.depth}
          style={{ zIndex: i, transform: reduced ? 'none' : undefined }}
        >
          {l.node || <MediaSlot id={l.slot} compact />}
        </div>
      ))}
      {children}
    </div>
  )
}
