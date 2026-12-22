import { describe, expect, it } from 'vitest'
import { mistAt, mistReach, mistTint } from './mist.js'

describe('mistAt', () => {
  it('is off while no seam is on screen', () => {
    expect(mistAt([-500, 1000, 2400], 1000)).toBeNull()
  })
  it('thickens towards the middle of the screen', () => {
    const r = (y) => mistAt([y], 1000).reach
    expect(r(500)).toBeGreaterThan(r(800))
    expect(r(800)).toBeGreaterThan(r(980))
    expect(r(995)).toBeLessThan(0.02)
  })
  it('follows the seam closest to the middle', () => {
    expect(mistAt([50, 600, 950], 1000).index).toBe(1)
  })
})

it('has a default tint in 0–1 colours', () => {
  expect(mistTint('s02').light).toEqual([1, 1, 1])
})

it('leaves no line of mist where an opening starts or ends', () => {
  expect(mistReach(0)).toBe(0)
  expect(mistReach(1)).toBeCloseTo(0)
  expect(mistReach(0.004)).toBeLessThan(0.005)
  expect(mistReach(0.5)).toBeCloseTo(0.22)
  expect(mistReach(0.5, 'train')).toBeGreaterThan(0.5)
  expect(mistReach(0, 'train')).toBe(0)
})
