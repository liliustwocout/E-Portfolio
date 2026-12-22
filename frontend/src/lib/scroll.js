import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { cutSpan } from './cuts.js'
import { restPoint } from './settle.js'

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

// Stretches of scroll where a picture is only half on screen, given by the scenes that have them: () => [[start, end], …]
const rests = new Set()
export function addRests(spans) {
  rests.add(spans)
  return () => rests.delete(spans)
}

// When the visitor stops halfway through an opening, the page glides on until one whole scene fills the screen.
export function settleOn(ids) {
  const lenis = current
  if (!lenis) return () => {}
  let timer = 0, way = 1, touching = false
  const settle = () => {
    if (touching || lenis.isStopped) return
    const spans = ids.map((id) => {
      const el = document.getElementById(id), top = el.getBoundingClientRect().top + window.scrollY
      return [top, top + cutSpan(el).in]
    })
    for (const more of rests) spans.push(...more())
    const y = lenis.isScrolling === 'smooth' ? lenis.targetScroll : window.scrollY
    const to = restPoint(y, spans, way)
    if (to === null) return
    const far = Math.abs(to - window.scrollY) / window.innerHeight
    lenis.scrollTo(to, { duration: 0.9 + Math.min(1, far) * 1.1, easing: (t) => 0.5 - Math.cos(Math.PI * t) / 2 })
  }
  const wait = (ms) => { clearTimeout(timer); timer = setTimeout(settle, ms) }
  const wheel = (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { way = Math.sign(e.deltaY); wait(220) } }
  const native = () => { if (lenis.isScrolling === 'native') { way = lenis.direction || way; wait(180) } }
  const down = (e) => { clearTimeout(timer); touching = e.pointerType === 'touch' }
  const touchEnd = () => { touching = false; wait(180) }
  window.addEventListener('wheel', wheel, { passive: true })
  window.addEventListener('pointerdown', down, true)
  window.addEventListener('touchend', touchEnd, { passive: true })
  window.addEventListener('touchcancel', touchEnd, { passive: true })
  const off = lenis.on('scroll', native)
  return () => {
    clearTimeout(timer); off?.()
    window.removeEventListener('wheel', wheel); window.removeEventListener('pointerdown', down, true)
    window.removeEventListener('touchend', touchEnd); window.removeEventListener('touchcancel', touchEnd)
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
