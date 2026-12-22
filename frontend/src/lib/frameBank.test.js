import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createFrameBank } from './frameBank.js'

let open, most
beforeEach(() => {
  open = 0; most = 0
  vi.stubGlobal('fetch', async (url) => ({ ok: true, blob: async () => url }))
  vi.stubGlobal('createImageBitmap', async () => { open++; most = Math.max(most, open); return { close() { open-- } } })
})
afterEach(() => vi.unstubAllGlobals())
const settle = () => new Promise((r) => setTimeout(r, 40))
const urls = Array.from({ length: 80 }, (_, i) => `/${i}`)

it('unpacks only the frames around the position, and follows it', async () => {
  const bank = createFrameBank(urls, () => {})
  await settle()
  expect(bank.frames[0]).toBeTruthy()
  bank.want(50); await settle()
  for (let i = 46; i <= 57; i++) expect(bank.frames[i]).toBeTruthy()
  expect(bank.frames[0]).toBeUndefined()
  expect(most).toBeLessThanOrEqual(19) // 16 kept + 3 being unpacked
  bank.rest(); expect(open).toBe(1)
  bank.close(); expect(open).toBe(0)
})
