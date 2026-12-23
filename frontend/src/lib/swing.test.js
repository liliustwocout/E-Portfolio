import { describe, expect, it } from 'vitest'
import { isStill, leanAt, swing } from './swing.js'

const run = (s, lean, seconds) => { for (let i = 0; i < seconds * 60; i++) s = swing(s, lean, 1 / 60); return s }

describe('swing', () => {
  it('trails behind the way the train goes, and never too far', () => {
    expect(leanAt(0)).toBe(0)
    expect(leanAt(0.4)).toBeLessThan(0)
    expect(leanAt(-0.4)).toBeGreaterThan(0)
    expect(leanAt(50)).toBe(-4)
  })
  it('swings past the middle when the train stops, then comes to rest', () => {
    const moving = run({ a: 0, v: 0 }, -4, 3)
    let s = moving, past = false
    for (let i = 0; i < 120; i++) { s = swing(s, 0, 1 / 60); past ||= s.a > 0.3 }
    expect(past).toBe(true)
    expect(isStill(run(s, 0, 10))).toBe(true)
  })
  it('survives a long pause between two frames', () => {
    const s = swing({ a: 5, v: 0 }, 0, 9)
    expect(Math.abs(s.a)).toBeLessThan(6)
  })
})
