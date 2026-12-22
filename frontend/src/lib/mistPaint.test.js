import { expect, it } from 'vitest'
import { paintMist } from './mistPaint.js'

it('covers both edges of the parting and leaves the rest clear', () => {
  const w = 96, h = 64, data = new Uint8ClampedArray(w * h * 4)
  paintMist(data, w, h, { time: 1, mode: 2, seam: 0.4, reach: 0.2, flow: 0.3, light: [1, 1, 1], shade: [0.7, 0.8, 0.9] })
  const column = (x) => Array.from({ length: h }, (_, y) => data[(y * w + x) * 4 + 3]).reduce((a, b) => a + b) / h
  const edge = Math.round((0.5 - 0.4 / 1.5) * w)
  expect(column(edge)).toBeGreaterThan(200)
  expect(column(w - edge)).toBeGreaterThan(200)
  expect(column(edge)).toBeGreaterThan(column(w / 2) + 80)
})
