import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { cutSpan } from './cuts.js'

gsap.registerPlugin(ScrollTrigger)

export const clamp01 = (x) => Math.min(1, Math.max(0, x))

export function rangeProgress(p, start, end) {
  if (end <= start) return p >= end ? 1 : 0
  return clamp01((p - start) / (end - start))
}

export function frameForProgress(p, count) {
  if (count <= 1) return 0
  return Math.floor(clamp01(p) * (count - 1))
}

let current = null

export function getLenis() {
  return current
}

export function initScroll({ reducedMotion }) {
  if (reducedMotion || typeof window === 'undefined') {
    current = null
    return { lenis: null, destroy() {} }
  }
  const lenis = new Lenis({ lerp: 0.1 })
  const tick = (time) => lenis.raf(time * 1000)
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  current = lenis
  return {
    lenis,
    destroy() {
      gsap.ticker.remove(tick)
      lenis.destroy()
      if (current === lenis) current = null
    },
  }
}

export function scrollToId(id, { reducedMotion } = {}) {
  const el = document.getElementById(id)
  if (!el) return
  // Land where the scene has finished opening, not on the first pixel of it.
  const offset = cutSpan(el).in
  if (current && !reducedMotion) current.scrollTo(el, { duration: 1.6, offset })
  else if (offset) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + offset)
  else el.scrollIntoView()
}

// `calm`: seconds for a long, soft landing, instead of the quick default.
export function scrollToY(y, { immediate = false, calm = 0 } = {}) {
  const how = immediate ? { immediate: true } : calm ? { duration: calm, easing: (t) => 0.5 * t + 0.25 * (1 - Math.cos(Math.PI * t)) } : { duration: 0.8 }
  if (current) current.scrollTo(y, how)
  else window.scrollTo(0, y)
}

export { gsap, ScrollTrigger }
