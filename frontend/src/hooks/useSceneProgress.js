import { useEffect, useState } from 'react'
import { cutSpan } from '../lib/cuts.js'
import { ScrollTrigger } from '../lib/scroll.js'
import useReducedMotion from './useReducedMotion.js'

// Progress (0–1) of an element through the viewport, driven by ScrollTrigger. By default it runs from the
// moment the scene has opened until the next one starts opening over it.
// With pin=true the element is pinned while progress runs (use a tall wrapper as `ref`
// and pin its first child via `pinTarget`).
export default function useSceneProgress(ref, { start = 'top top', end = 'bottom bottom', pinTarget = null, onUpdate } = {}) {
  const reduced = useReducedMotion()
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    if (reduced || !ref.current) return
    const section = ref.current.closest('[data-scene]')
    const st = ScrollTrigger.create({
      trigger: ref.current,
      start: start === 'top top' ? () => `top+=${cutSpan(section).in} top` : start,
      end: end === 'bottom bottom' ? () => `bottom-=${cutSpan(section).out} bottom` : end,
      pin: pinTarget?.current || false,
      pinSpacing: false,
      onUpdate: (self) => {
        setProgress(self.progress)
        onUpdate?.(self.progress)
      },
    })
    return () => st.kill()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, start, end])
  return reduced ? 0 : progress
}
