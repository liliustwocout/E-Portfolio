import { useEffect, useRef, useState } from 'react'
import useReducedMotion from '../hooks/useReducedMotion.js'
import useInView from '../hooks/useInView.js'

const DURATION = 1200
const easeOutCubic = (t) => 1 - (1 - t) ** 3

// A number that counts up from 0 (1.2 s, easeOutCubic) the first time it is on screen.
export default function StatTag({ value, label, decimals = 0, prefix = '', suffix = '', className = '' }) {
  const reduced = useReducedMotion()
  const ref = useRef(null)
  const inView = useInView(ref, { rootMargin: '0px', once: true })
  const numeric = typeof value === 'number'
  const [shown, setShown] = useState(numeric && !reduced ? 0 : value)

  useEffect(() => {
    if (!numeric) { setShown(value); return }
    if (reduced) { setShown(value); return }
    if (!inView) return
    const t0 = Date.now()
    let timer = 0
    const tick = () => {
      const t = Math.min(1, (Date.now() - t0) / DURATION)
      setShown(value * easeOutCubic(t))
      if (t < 1) timer = setTimeout(tick, 16)
    }
    tick()
    return () => clearTimeout(timer)
  }, [inView, reduced, numeric, value])

  const text = numeric ? Number(shown).toFixed(decimals) : shown
  return (
    <div ref={ref} className={`stat-tag ${className}`}>
      <span className="stat-tag__value" data-testid="stat-value" aria-hidden="true">{prefix}{text}{suffix}</span>
      <span className="stat-tag__label">{label}</span>
      <span className="sr-only">{`${prefix}${numeric ? value.toFixed(decimals) : value}${suffix} ${label}`}</span>
    </div>
  )
}
