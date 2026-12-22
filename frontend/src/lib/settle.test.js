import { describe, expect, it } from 'vitest'
import { landing, restPoint } from './settle.js'

describe('landing', () => {
  it('takes the nearest card', () => { expect(landing(0, 1.7, 5)).toBe(2); expect(landing(2, 2.05, 5)).toBe(2) })
  it('moves on after a clear swipe', () => { expect(landing(2, 2.3, 5)).toBe(3); expect(landing(2, 1.7, 5)).toBe(1) })
  it('stays inside the row', () => { expect(landing(5, 5.4, 5)).toBe(5); expect(landing(0, -0.4, 5)).toBe(0) })
})

describe('restPoint', () => {
  const spans = [[1000, 1800], [4000, 4800]]
  it('leaves whole scenes alone', () => { for (const y of [0, 1000, 1800, 3000, 4000, 4800]) expect(restPoint(y, spans, 1)).toBeNull() })
  it('finishes the opening in the direction of travel, even after one wheel notch', () => {
    expect(restPoint(1100, spans, 1)).toBe(1800)
    expect(restPoint(4700, spans, -1)).toBe(4000)
  })
  it('closes the last few pixels', () => { expect(restPoint(1010, spans, 1)).toBe(1000); expect(restPoint(1790, spans, -1)).toBe(1800) })
})
