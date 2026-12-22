import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { cutSpan } from '../lib/cuts.js'
import { ScrollTrigger, clamp01, gsap, scrollToY } from '../lib/scroll.js'
import { follow, rideAt } from '../lib/stops.js'

const CALM = 2.2 // seconds a button takes to bring the next stop

// A pinned scene with `count` stops. The ride glides after the scroll instead of copying its every jerk.
// `draw(at)` gets the place on every frame and writes straight to the DOM; React only hears when the nearest stop
// changes. The clock is GSAP's own, and only runs while there is ground to cover.
export default function useStops(wrap, count, { still = false, top, draw } = {}) {
  const [here, setHere] = useState(0)
  const ride = useRef({ at: 0, speed: 0 })
  const paint = useRef(draw)
  const aim = useRef(null)
  // Items that have just been added need their place before they are first shown.
  useLayoutEffect(() => { paint.current = draw; if (!still) draw(ride.current.at) })

  useEffect(() => {
    if (still || !wrap.current) return
    const section = wrap.current.closest('[data-scene]')
    let goal = 0, running = false
    const step = (time, ms) => {
      // After a long gap (tab in the background) carry on from here rather than leap.
      const dt = Math.min(0.05, ms / 1000)
      for (let i = 0; i < 4; i++) ride.current = follow(ride.current, goal, dt / 4, { top })
      const { at } = ride.current
      paint.current(at)
      setHere(Math.round(at))
      if (at === goal) { gsap.ticker.remove(step); running = false }
    }
    const aimAt = (self) => {
      goal = rideAt(self.progress, count, 0.2, 0.35)
      if (!running && ride.current.at !== goal) { running = true; gsap.ticker.add(step) }
    }
    const st = ScrollTrigger.create({
      trigger: wrap.current,
      start: () => `top+=${cutSpan(section).in} top`,
      end: () => `bottom-=${cutSpan(section).out} bottom`,
      onUpdate: aimAt, onRefresh: aimAt,
    })
    return () => { st.kill(); gsap.ticker.remove(step) }
  }, [wrap, count, still, top])

  const go = (by) => {
    // Quick presses add up: the next one counts from where the last one is heading.
    const i = Math.max(0, Math.min(count - 1, (aim.current?.i ?? here) + by))
    clearTimeout(aim.current?.timer)
    aim.current = { i, timer: setTimeout(() => { aim.current = null }, CALM * 1000 + 400) }
    const r = wrap.current.getBoundingClientRect(), { in: a, out: b } = cutSpan(wrap.current.closest('[data-scene]'))
    scrollToY(r.top + window.scrollY + a + clamp01(i / (count - 1)) * (r.height - window.innerHeight - a - b), { calm: CALM })
  }
  return { here, go }
}
