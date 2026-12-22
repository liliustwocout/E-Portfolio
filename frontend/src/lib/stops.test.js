import { describe, expect, it } from 'vitest'
import { cardPose, follow, rideAt } from './stops.js'

describe('rideAt', () => {
  it('starts on the first stop, ends on the last and never goes back', () => {
    expect([rideAt(0, 6), rideAt(1, 6)]).toEqual([0, 5])
    let last = 0
    for (let p = 0; p <= 1; p += 0.01) { const v = rideAt(p, 6); expect(v).toBeGreaterThanOrEqual(last); last = v }
  })
  it('rests around every stop', () => {
    for (let i = 0; i < 6; i++) for (const off of [-0.03, 0, 0.03]) expect(rideAt(i / 5 + off, 6)).toBeCloseTo(i)
  })
})

describe('cardPose', () => {
  it('faces the viewer when it is its turn', () => {
    const c = cardPose(0)
    for (const k of ['x', 'y', 'z', 'turn', 'haze']) expect(c[k]).toBeCloseTo(0)
    expect(c.opacity).toBe(1)
  })
  it('queues deeper the further it is and is gone once passed', () => {
    expect(cardPose(2).z).toBeLessThan(cardPose(1).z)
    expect(cardPose(1).opacity).toBe(1)
    expect(cardPose(3).opacity).toBe(0)
    expect(cardPose(-1).opacity).toBe(0)
  })
})

describe('a drifting ride', () => {
  it('still lands on the stops but never stands still', () => {
    for (let i = 0; i < 6; i++) expect(rideAt(i / 5, 6, 0.2, 0.35)).toBeCloseTo(i)
    let last = -1
    for (let p = 0; p <= 1; p += 0.005) { const v = rideAt(p, 6, 0.2, 0.35); expect(v).toBeGreaterThan(last); last = v }
  })
})

describe('follow', () => {
  const run = (target, secs, start = { at: 0, speed: 0 }) => {
    let s = start, peak = 0
    for (let t = 0; t < secs; t += 1 / 120) { s = follow(s, target, 1 / 120); peak = Math.max(peak, Math.abs(s.speed)); expect(s.at).toBeLessThanOrEqual(target + 1e-6) }
    return { ...s, peak }
  }
  it('arrives without overshooting and stops there', () => expect(run(1, 3)).toMatchObject({ at: 1, speed: 0 }))
  it('has a top speed, but catches up when far behind', () => {
    expect(run(1, 3).peak).toBeLessThanOrEqual(1.5)
    expect(run(5, 4).at).toBe(5)
  })
})
