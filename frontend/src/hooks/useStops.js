import { useRef } from 'react'
import { cutSpan } from '../lib/cuts.js'
import { clamp01, scrollToY } from '../lib/scroll.js'
import { rideAt } from '../lib/stops.js'
import useFollow from './useFollow.js'

const CALM = 2.2 // seconds a button takes to bring the next stop

// A pinned scene with `count` stops: where the ride is, which stop is nearest, and a slow glide to the next one.
export default function useStops(wrap, p, count, { still = false, top } = {}) {
  const at = useFollow(rideAt(p, count, 0.2, 0.35), { still, top })
  const here = Math.round(at)
  const aim = useRef(null)
  const go = (step) => {
    // Quick presses add up: the next one counts from where the last one is heading.
    const i = Math.max(0, Math.min(count - 1, (aim.current?.i ?? here) + step))
    clearTimeout(aim.current?.timer)
    aim.current = { i, timer: setTimeout(() => { aim.current = null }, CALM * 1000 + 400) }
    const r = wrap.current.getBoundingClientRect(), { in: a, out: b } = cutSpan(wrap.current.closest('[data-scene]'))
    scrollToY(r.top + window.scrollY + a + clamp01(i / (count - 1)) * (r.height - window.innerHeight - a - b), { calm: CALM })
  }
  return { at, here, go }
}
