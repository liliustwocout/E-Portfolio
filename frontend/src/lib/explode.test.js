import { describe, expect, it } from 'vitest'
import { explodeProgress, layerY } from './explode.js'

describe('E-nose explode', () => {
  it('is closed while entering and open at mid-screen', () => {
    expect(explodeProgress({ top: 800, height: 400 }, 1000)).toBe(0)
    expect(explodeProgress({ top: 300, height: 400 }, 1000)).toBe(1)
  })
  it('moves layers linearly and never past the ends', () => {
    expect(layerY('lid', 0)).toBe(0)
    expect(layerY('lid', 0.5)).toBeCloseTo(layerY('lid', 1) / 2)
    expect(layerY('base', 3)).toBe(layerY('base', 1))
  })
})
