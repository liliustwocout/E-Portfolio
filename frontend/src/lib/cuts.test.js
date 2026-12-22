import { describe, expect, it } from 'vitest'
import { CUTS, cutClip, cutEdge, trainAt, unseen } from './cuts.js'

const W = 1200, H = 800

describe('scene openings', () => {
  it.each(Object.keys(CUTS))('%s is shut before it starts and gone once open', (id) => {
    expect(cutClip(CUTS[id], 0, 0, W, H)).toBe('inset(50%)')
    expect(cutClip(CUTS[id], 1, 700, W, H)).toBe('none')
  })
  it.each(Object.entries(CUTS).filter(([, c]) => c.shape === 'circle'))('%s ring grows past every corner', (_, cut) => {
    const r = cutEdge(cut, 1, W, H).rad * H
    for (const [x, y] of [[0, 0], [W, 0], [0, H], [W, H]]) expect(r).toBeGreaterThan(Math.hypot(x - cut.at[0] * W, y - cut.at[1] * H))
  })
  it('moves with the scroll so the hole stays put on screen', () => {
    expect(cutClip(CUTS.s04, 0.5, 300, W, H)).toMatch(/at 600\.0px 748\.0px\)$/)
  })
  it('the train enters from the left and leaves on the right, over the edge it drags', () => {
    expect(trainAt(0, W, H).left + trainAt(0, W, H).width).toBeCloseTo(0)
    expect(trainAt(1, W, H).left).toBeCloseTo(W)
    for (const o of [0.3, 0.5, 0.7]) {
      const t = trainAt(o, W, H)
      if (t.edge > 0 && t.edge < W) { expect(t.edge).toBeGreaterThan(t.left); expect(t.edge).toBeLessThan(t.left + t.width) }
    }
    expect(trainAt(1, W, H).edge).toBe(W)
  })
})

describe('unseen', () => {
  const at = (top, bottom) => ({ top, bottom })
  it('keeps the scene on screen and the one opening over it alive', () => {
    expect(unseen([at(-900, 900), at(-300, 2000), at(2000, 4000)], [1, 0.4, 0], H)).toEqual([false, false, true])
  })
  it('rests scenes that are off the screen, still shut or covered', () => {
    expect(unseen([at(-3000, -10), at(-2000, 800), at(-680, 2000)], [1, 1, 1], H)).toEqual([true, true, false])
    expect(unseen([at(-900, 900), at(100, 2000)], [1, 0], H)).toEqual([false, true])
  })
})
