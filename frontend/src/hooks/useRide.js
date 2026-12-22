import { useEffect, useRef, useState } from 'react'
import { cutSpan } from '../lib/cuts.js'
import { addRests, gsap } from '../lib/scroll.js'

const HOLD = 0.23 // share of a leg spent resting at each of its ends

// A pinned scene that travels through `count` full pictures, as one GSAP timeline scrubbed by the scroll.
// `draw(at)` gets the place (0…count-1) on every frame and writes to the DOM; React only hears about whole stops.
// `tail`: screens of scroll at the end that belong to something else. Stopping between two pictures finishes the slide.
export default function useRide(wrap, count, { draw, tail = 0, on = true }) {
  const [here, setHere] = useState(0)
  const at = useRef(0)
  const where = useRef(() => 0)
  const paint = useRef(draw)
  useEffect(() => { paint.current = draw; if (on) draw(at.current) })

  useEffect(() => {
    if (!on) return
    const el = wrap.current, section = el.closest('[data-scene]'), q = { at: 0 }
    const show = () => { at.current = q.at; paint.current(q.at); setHere(Math.round(q.at)) }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { duration: 1 - 2 * HOLD, ease: 'sine.inOut' },
        onUpdate: show,
        scrollTrigger: {
          trigger: el, scrub: 0.8, invalidateOnRefresh: false,
          start: () => `top+=${cutSpan(section).in} top`,
          end: () => `bottom-=${tail * window.innerHeight} bottom`,
        },
      })
      for (let i = 1; i < count; i++) tl.to(q, { at: i }, i - 1 + HOLD)
      tl.to({}, { duration: HOLD }) // rest on the last one
    }, el)
    const leg = () => {
      const top = el.getBoundingClientRect().top + window.scrollY + cutSpan(section).in
      const end = el.getBoundingClientRect().bottom + window.scrollY - (1 + tail) * window.innerHeight
      return { top, len: (end - top) / (count - 1) }
    }
    where.current = (i) => { const { top, len } = leg(); return top + i * len }
    const off = addRests(() => {
      const { top, len } = leg()
      return Array.from({ length: count - 1 }, (_, i) => [top + (i + HOLD) * len, top + (i + 1 - HOLD) * len])
    })
    return () => { off(); ctx.revert() }
  }, [on, wrap, count, tail])

  return { here, yOf: (i) => where.current(Math.max(0, Math.min(count - 1, i))) }
}
