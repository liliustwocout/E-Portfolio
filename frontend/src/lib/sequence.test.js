import { describe, expect, it } from 'vitest'
import { blendLayers, framePosition } from './sequence.js'

const zoom = { at: [0.5, 0.6], every: 5, scale: [1.02, 1.1] }

describe('in-between frames', () => {
  it('maps progress to a fractional frame', () => {
    expect(framePosition(0.5, 4)).toBe(1.5)
    expect(framePosition(2, 4)).toBe(3)
  })
  it('paints one frame when it lands exactly on it', () => {
    expect(blendLayers(3, zoom)).toEqual([{ frame: 3, scale: 1, alpha: 1 }])
  })
  it('meets the next frame without a jump', () => {
    const [a, b] = blendLayers(2.98, zoom)
    expect(b).toMatchObject({ frame: 3 })
    expect(b.scale).toBeCloseTo(1, 2)
    expect(b.alpha).toBeCloseTo(0.98)
    expect(a.scale / b.scale).toBeCloseTo(1.02 + 0.08 * 0.4, 5)
  })
  it('only cross-fades a clip filmed from one spot', () => {
    expect(blendLayers(1.5).map((l) => l.scale)).toEqual([1, 1])
  })
})
