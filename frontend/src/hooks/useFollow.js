import { useEffect, useRef, useState } from 'react'
import { follow } from '../lib/stops.js'

// A value that glides after `target` instead of copying every jerk of the scroll. Only runs while it has ground to cover.
export default function useFollow(target, { still = false, top } = {}) {
  const [at, setAt] = useState(target)
  const state = useRef({ at: target, speed: 0 })
  const goal = useRef(target)
  const raf = useRef(0)
  useEffect(() => {
    goal.current = target
    if (still) { state.current = { at: target, speed: 0 }; return }
    if (raf.current || state.current.at === target) return
    let last = performance.now()
    const step = (now) => {
      // After a long gap (tab in the background) carry on from here rather than leap.
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000)
      last = now
      for (let i = 0; i < 4; i++) state.current = follow(state.current, goal.current, dt / 4, { top })
      setAt(state.current.at)
      raf.current = state.current.at === goal.current ? 0 : requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
  }, [target, still, top])
  useEffect(() => () => { cancelAnimationFrame(raf.current); raf.current = 0 }, [])
  return still ? target : at
}
