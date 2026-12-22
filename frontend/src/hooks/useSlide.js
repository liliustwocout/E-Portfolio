import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/scroll.js'
import { landing } from '../lib/settle.js'

const REST = 160 // ms without a sideways wheel before the row settles on a card

// A row that slides sideways, `steps` cards long: sideways wheel, drag, arrow keys and buttons. It always comes to rest
// on a card. `draw(v)` gets the place (0…steps) on every frame and writes to the DOM; React only hears about whole steps.
export default function useSlide(stage, { steps, cardWidth, draw, held, on }) {
  const [step, setStep] = useState(0)
  const row = useRef({ v: 0, to: 0 })
  const paint = useRef(draw)
  const glide = useRef(null)
  useEffect(() => { paint.current = draw })

  const show = useCallback(() => {
    paint.current(row.current.v)
    setStep(Math.round(row.current.v))
  }, [])
  const goTo = useCallback((to) => {
    row.current.to = Math.max(0, Math.min(steps, to))
    glide.current?.(row.current.to)
  }, [steps])

  useEffect(() => {
    if (!on) return
    const q = row.current
    // One tween, steered again and again, rather than a new one for every wheel event.
    glide.current = gsap.quickTo(q, 'v', { duration: 1.1, ease: 'power3.out', onUpdate: show })
    show()
    const el = stage.current
    let rest = 0, from = 0
    const wheel = (e) => {
      const x = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX
      if (Math.abs(x) <= Math.abs(e.shiftKey ? 0 : e.deltaY)) return
      e.preventDefault()
      if (!rest) from = Math.round(q.to)
      clearTimeout(rest)
      goTo(q.to + (x * (e.deltaMode ? 33 : 1)) / cardWidth())
      rest = setTimeout(() => { rest = 0; goTo(landing(from, q.to, steps)) }, REST)
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      clearTimeout(rest)
      el.removeEventListener('wheel', wheel)
      gsap.killTweensOf(q)
      glide.current = null
    }
  }, [on, stage, steps, cardWidth, goTo, show])

  // The row stays under the pointer while dragged.
  const onPointerDown = (e) => {
    if (e.button !== 0 || !steps || held.current) return
    const q = row.current, x0 = e.clientX, from = q.v, size = cardWidth()
    let moved = false
    const move = (ev) => {
      if (!moved && Math.abs(ev.clientX - x0) < 6) return
      moved = true
      q.v = q.to = Math.max(0, Math.min(steps, from + (x0 - ev.clientX) / size))
      glide.current?.(q.v, q.v)
      show()
    }
    const up = () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up)
      if (moved) goTo(landing(Math.round(from), q.v, steps))
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
  }
  const onKeyDown = (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (by) { e.preventDefault(); goTo(Math.round(row.current.to) + by) }
  }
  return { step, go: (by) => goTo(Math.round(row.current.to) + by), onPointerDown, onKeyDown }
}
