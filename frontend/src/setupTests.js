import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(() => cleanup())

// jsdom has no matchMedia; GSAP ScrollTrigger and useReducedMotion need it.
if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  })
}

// jsdom has no ResizeObserver / IntersectionObserver (Lenis, useInView). Tests that
// need to drive intersections replace window.IntersectionObserver themselves.
class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return [] }
}
if (typeof window !== 'undefined') {
  if (!window.ResizeObserver) window.ResizeObserver = NoopObserver
  if (!window.IntersectionObserver) window.IntersectionObserver = NoopObserver
}
