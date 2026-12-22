import { expect, it } from 'vitest'
import { BANKS, bankPose, coverBox } from './clouds.js'

it('shows the same part of a picture as object-fit: cover', () => {
  expect(coverBox(1600, 900, 16 / 9)).toEqual([0, 0, 1, 1])
  const [x, y, w, h] = coverBox(900, 900, 2, 0.5)
  expect([x, y, w, h]).toEqual([0.25, 0, 0.5, 1])
  expect(coverBox(1800, 600, 2)[3]).toBeCloseTo(2 / 3)
})
it('lifts every bank smoothly from below the screen to its place', () => {
  for (const b of BANKS) {
    expect(bankPose(b, 0)).toBeNull()
    expect(b.from[1]).toBeGreaterThan(120)
    let last = b.from[1]
    for (let d = b.at + 0.01; d <= 1; d += 0.01) {
      const y = bankPose(b, d).y
      expect(y).toBeLessThanOrEqual(last)
      expect(last - y).toBeLessThan(6)
      last = y
    }
    expect(bankPose(b, 1)).toMatchObject({ x: b.to[0], y: b.to[1] })
  }
})
