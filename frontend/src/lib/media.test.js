import { describe, expect, it } from 'vitest'
import { resolveMedia } from './media.js'
import media from '../content/media.json'

const base = { kind: 'video', aspect: '16/9', alt: { en: 'a', vi: 'a' }, need: { en: 'n', vi: 'n' }, spec: 's', poster: null }
const slots = [
  { ...base, id: 'final', status: 'final', src: '/media/final.mp4', fallback: null },
  { ...base, id: 'stock', status: 'stock', src: '/media/stock.mp4', fallback: null },
  { ...base, id: 'wantsStock', status: 'placeholder', src: null, fallback: 'stock' },
  { ...base, id: 'empty', status: 'placeholder', src: null, fallback: null },
  { ...base, id: 'emptyFallback', status: 'placeholder', src: null, fallback: 'empty' },
]

describe('resolveMedia', () => {
  it('uses the slot src when present', () => {
    const r = resolveMedia('final', slots)
    expect(r).toMatchObject({ src: '/media/final.mp4', status: 'final', isPlaceholder: false })
  })
  it('uses the fallback src and marks it stock', () => {
    const r = resolveMedia('wantsStock', slots)
    expect(r).toMatchObject({ id: 'wantsStock', src: '/media/stock.mp4', status: 'stock', isPlaceholder: false })
  })
  it('describes the fallback picture, not the missing one', () => {
    const alt = { en: 'A painting', vi: 'Tranh vẽ' }
    const own = { ...base, id: 'clip', status: 'placeholder', src: null, fallback: 'art' }
    expect(resolveMedia('clip', [own, { ...base, id: 'art', src: '/a.webp', alt }]).alt).toEqual(alt)
  })
  it('is a placeholder when neither slot nor fallback has a file', () => {
    expect(resolveMedia('empty', slots)).toMatchObject({ src: null, isPlaceholder: true })
    expect(resolveMedia('emptyFallback', slots)).toMatchObject({ src: null, isPlaceholder: true })
  })
  it('returns a placeholder naming an unknown id instead of throwing', () => {
    const r = resolveMedia('ghost', slots)
    expect(r.isPlaceholder).toBe(true)
    expect(r.need.en).toContain('ghost')
  })
})

describe('media.json', () => {
  it('has unique ids', () => {
    const ids = media.slots.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('every fallback points to a real slot', () => {
    const ids = new Set(media.slots.map((s) => s.id))
    for (const s of media.slots) if (s.fallback) expect(ids.has(s.fallback), s.id).toBe(true)
  })
})
