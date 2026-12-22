import { expect, it } from 'vitest'
import { actAt, bubbleShift, cell, idleAt, nextGreeter } from './passengers.js'

it('loops the resting frames', () => {
  expect(idleAt(0, 30)).toBe(0)
  expect(idleAt(4900, 30)).toBe(29)
  expect(idleAt(5000, 30)).toBe(0)
  expect(idleAt(-100, 30)).toBe(29)
})
it('holds one drawing with reduced motion', () => expect(idleAt(3333, 30, true)).toBe(0))
it('plays a greeting once', () => {
  expect(actAt(0, 24)).toBe(0)
  expect(actAt(2350, 24)).toBe(23)
  expect(actAt(2400, 24)).toBeNull()
})
it('finds a frame in the strip', () => expect(cell(8, { cols: 6, w: 100, h: 50 })).toEqual([200, 50]))
it('never picks the same greeter twice in a row', () => {
  for (let last = 0; last < 5; last++) for (const r of [0, 0.3, 0.6, 0.999]) {
    const k = nextGreeter(last, 5, r)
    expect(k).not.toBe(last)
    expect(k).toBeGreaterThanOrEqual(0)
    expect(k).toBeLessThan(5)
  }
})
it('keeps a bubble on screen without leaving its speaker', () => {
  expect(bubbleShift(600, 200, 1280)).toBe(0)
  expect(bubbleShift(60, 200, 375)).toBe(52)
  expect(bubbleShift(330, 200, 375)).toBe(-66)
  expect(bubbleShift(-300, 200, 375)).toBe(66)
})
