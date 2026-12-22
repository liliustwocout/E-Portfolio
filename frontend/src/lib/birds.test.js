import { describe, expect, it } from 'vitest'
import { gone, makeFlock, wing } from './birds.js'

describe('birds', () => {
  it('starts every flock off screen, heading in', () => {
    for (let i = 0; i < 40; i++) {
      const f = makeFlock(1200, 800)
      if (f.dir > 0) expect(f.x + Math.max(...f.birds.map((b) => b.dx))).toBeLessThan(0)
      else expect(f.x).toBeGreaterThan(1200)
      expect(gone(f, 1200)).toBe(false)
      expect(gone({ ...f, x: f.dir * 1e5 }, 1200)).toBe(true)
    }
  })
  it('keeps the wing beat in range', () => {
    for (let t = 0; t < 20; t += 0.13) expect(Math.abs(wing(t, { beat: 8, phase: 1 }))).toBeLessThanOrEqual(1.01)
  })
})
