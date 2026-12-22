import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ImageSequenceCanvas from './ImageSequenceCanvas.jsx'

const list = () => Array.from({ length: 5 }, (_, i) => `/f${i}.webp`)
let asked, drawn

beforeEach(() => {
  asked = []; drawn = []
  vi.stubGlobal('IntersectionObserver', class { constructor(cb) { this.cb = cb } observe() { this.cb([{ isIntersecting: true }]) } disconnect() {} })
  vi.stubGlobal('fetch', (url) => new Promise((ok) => asked.push({ url, ok })))
  vi.stubGlobal('createImageBitmap', async (blob) => ({ url: blob, width: 16, height: 9, close() {} }))
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage: (img) => drawn.push(img.url) })
})
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })
const load = (url) => act(async () => {
  asked.filter((m) => m.url === url).forEach((m) => m.ok({ ok: true, blob: async () => url }))
  await new Promise((r) => setTimeout(r, 5))
})

describe('ImageSequenceCanvas', () => {
  it('keeps loaded frames when the parent passes a new but equal list', async () => {
    const { rerender } = render(<ImageSequenceCanvas frames={list()} progress={0} />)
    for (const f of list()) await load(f)
    rerender(<ImageSequenceCanvas frames={list()} progress={1} />)
    expect(asked).toHaveLength(5)
    expect(drawn.at(-1)).toBe('/f4.webp')
  })

  it('redraws when the wanted frame arrives after the scroll stopped', async () => {
    const { rerender } = render(<ImageSequenceCanvas frames={list()} progress={0} />)
    await load('/f0.webp')
    rerender(<ImageSequenceCanvas frames={list()} progress={0.5} />)
    expect(drawn.at(-1)).toBe('/f0.webp')
    await load('/f2.webp')
    expect(drawn.at(-1)).toBe('/f2.webp')
  })
})
