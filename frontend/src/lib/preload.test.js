import { describe, expect, it, vi } from 'vitest'
import { preloadAll, assetsForScene } from './preload.js'

describe('preloadAll', () => {
  it('reports 1 at once for an empty list', async () => {
    const onProgress = vi.fn()
    await preloadAll([], onProgress, async () => {})
    expect(onProgress).toHaveBeenLastCalledWith(1)
  })
  it('counts failed loads as done', async () => {
    const onProgress = vi.fn()
    const load = (u) => (u === 'bad' ? Promise.reject(new Error('404')) : Promise.resolve())
    await preloadAll(['a', 'bad', 'c', 'd'], onProgress, load)
    expect(onProgress.mock.calls.map((c) => c[0])).toEqual([0.25, 0.5, 0.75, 1])
  })
})

describe('assetsForScene', () => {
  const img = (id, src, scene = 'S02') => ({ id, kind: 'image', scene, status: src ? 'generated' : 'placeholder', src, aspect: '16/9', alt: { en: id } })
  const slots = [
    img('G2.sky', '/media/img/G2/sky-1920.webp'), img('G2.mid', '/media/img/G2/mid-1920.webp'),
    img('G2v.sky', '/media/img/G2v/sky-1920.webp'), img('G2v.mid', null),
    img('P1.portrait', null), img('G3.sky', '/media/img/G3/sky-1920.webp', 'S03'),
  ]
  it('desktop: the scene\'s own 1920 layers, never 3840, no placeholders', () => {
    const urls = assetsForScene('s02', slots, { mobile: false })
    expect(urls).toEqual(['/media/img/G2/sky-1920.webp', '/media/img/G2/mid-1920.webp'])
    expect(urls.some((u) => u.includes('-3840'))).toBe(false)
  })
  it('mobile: the vertical variant at 1280, desktop layer when the vertical one is missing', () => {
    expect(assetsForScene('s02', slots, { mobile: true })).toEqual(['/media/img/G2v/sky-1280.webp', '/media/img/G2/mid-1280.webp'])
  })
  it('only takes slots of that scene', () => {
    expect(assetsForScene('s03', slots, { mobile: false })).toEqual(['/media/img/G3/sky-1920.webp'])
  })
})
