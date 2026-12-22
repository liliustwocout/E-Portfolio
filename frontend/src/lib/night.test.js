import { describe, expect, it } from 'vitest'
import { burn, makeMeteor, makeStars } from './night.js'

describe('night sky', () => {
  it('keeps the stars in the sky part of the picture', () => {
    for (const s of makeStars(200)) { expect(s.x).toBeGreaterThanOrEqual(0); expect(s.x).toBeLessThanOrEqual(1); expect(s.y).toBeLessThanOrEqual(0.62) }
  })
  it('starts a meteor where the visitor clicked, always falling, into the wider side', () => {
    const left = makeMeteor(1000, 800, { x: 100, y: 50 }), right = makeMeteor(1000, 800, { x: 900, y: 50 })
    expect([left.x, left.y]).toEqual([100, 50])
    expect(left.vx).toBeGreaterThan(0); expect(right.vx).toBeLessThan(0)
    expect(left.vy).toBeGreaterThan(0); expect(right.vy).toBeGreaterThan(0)
  })
  it('a meteor lights up and burns out', () => {
    const m = makeMeteor(1000, 800)
    expect(burn(m)).toBe(0)
    expect(burn({ ...m, age: m.life / 2 })).toBeCloseTo(1)
    expect(burn({ ...m, age: m.life * 2 })).toBeCloseTo(0)
  })
})
