import { describe, expect, it } from 'vitest'
import { CARD_STEP, hookPoint, horizontalDistance, slideSteps, stepAt } from './layout.js'

describe('award row', () => {
  it('shows three cards, so eight cards slide five steps', () => {
    expect(slideSteps(8)).toBe(5)
    expect(slideSteps(2)).toBe(0)
  })
  it('finds the step nearest to the scroll progress', () => {
    expect([0, 0.21, 1, 1.4].map((p) => stepAt(p, 8))).toEqual([0, 1, 5, 5])
    expect(stepAt(0.5, 2)).toBe(0)
  })
  it('hooks cards about one step apart along the lantern string', () => {
    const xs = Array.from({ length: 8 }, (_, i) => hookPoint(i, 1000).x)
    xs.slice(1).forEach((x, i) => expect(Math.abs(x - xs[i] - 1000 * CARD_STEP)).toBeLessThan(15))
  })
})

describe('horizontalDistance', () => {
  it('is how far a wide track must travel', () => expect(horizontalDistance(3000, 1440)).toBe(1560))
  it('is 0 when the track fits', () => expect(horizontalDistance(800, 1440)).toBe(0))
})
