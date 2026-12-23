import { expect, it } from 'vitest'
import { fitFont, inkFor, pieces } from './cardFace.js'

it('uses dark ink on light cards and light ink on dark cards', () => {
  expect(inkFor('#FFF9EE')).toBe('#1f2a37')
  expect(inkFor('#C9EFB5')).toBe('#1f2a37')
  expect(inkFor('#4CB86B')).toBe('#fffdf6')
})

// 10 px per character at 10px font: enough of a canvas to measure with.
const fakeCtx = () => ({ font: '', measureText(s) { return { width: s.length * parseInt(this.font.match(/(\d+)px/)[1], 10) } } })

it('shrinks the title until its longest word fits the card', () => {
  const ctx = fakeCtx()
  const size = fitFont(ctx, 'University-level Research', 400, 64)
  expect('University-level'.length * size).toBeLessThanOrEqual(400)
  expect(ctx.font).toContain(`${size}px`)
})
it('keeps the full size for short words', () => expect(fitFont(fakeCtx(), 'JLPT N3', 400, 64)).toBe(64))

it('breaks Latin text at spaces only', () => expect(pieces('Top 20 · AIoT')).toEqual(['Top ', '20 ', '· ', 'AIoT']))
it('breaks Japanese between words, never before punctuation or inside a Latin name', () => {
  const text = '電子鼻プロジェクトで出場。エッジAIでH₂Sガスを検知。', parts = pieces(text)
  expect(parts.join('')).toBe(text)
  expect(parts.length).toBeGreaterThan(4)
  for (const p of parts) expect(p).not.toMatch(/^[、。）」ー]/)
  expect(parts.some((p) => p.includes('H₂S'))).toBe(true)
})
