import { describe, expect, it } from 'vitest'
import { clamp01, frameForProgress, initScroll, rangeProgress } from './scroll.js'

describe('rangeProgress', () => {
  it('is linear inside the range', () => expect(rangeProgress(0.25, 0.2, 0.4)).toBeCloseTo(0.25))
  it('is 0 before the range', () => expect(rangeProgress(0.1, 0.2, 0.4)).toBe(0))
  it('is 1 after the range', () => expect(rangeProgress(0.9, 0.2, 0.4)).toBe(1))
})

describe('frameForProgress', () => {
  it('maps 0 to the first frame', () => expect(frameForProgress(0, 120)).toBe(0))
  it('maps 1 to the last frame', () => expect(frameForProgress(1, 120)).toBe(119))
  it('floors in the middle', () => expect(frameForProgress(0.5, 120)).toBe(59))
  it('clamps negative progress', () => expect(frameForProgress(-1, 10)).toBe(0))
})

describe('clamp01', () => {
  it('clamps both ends', () => expect([clamp01(-2), clamp01(0.3), clamp01(4)]).toEqual([0, 0.3, 1]))
})

describe('initScroll', () => {
  it('does not start smooth scrolling when reduced motion is requested', () => {
    const s = initScroll({ reducedMotion: true })
    expect(s.lenis).toBeNull()
    s.destroy()
  })
})
