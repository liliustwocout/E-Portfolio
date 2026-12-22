// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { loopArgs, seqArgs } from './lib.mjs'

describe('loopArgs', () => {
  const a = loopArgs('a.mp4', 'out/x', { lut: 'outdoor.cube' })
  it('grades, scales and fast-starts the mp4', () => {
    expect(a.mp4).toContain('lut3d=outdoor.cube,scale=1920:-2')
    expect(a.mp4).toContain('+faststart')
    expect(a.mp4.at(-1)).toBe('out/x.mp4')
  })
  it('encodes webm with vp9', () => {
    expect(a.webm).toContain('libvpx-vp9')
    expect(a.webm.at(-1)).toBe('out/x.webm')
  })
  it('drops audio', () => expect(a.mp4).toContain('-an'))
})

describe('seqArgs', () => {
  it('cuts the requested window into numbered webp frames', () => {
    const s = seqArgs('a.mp4', 'd', { fps: 24, seconds: 5 })
    expect(s).toEqual(expect.arrayContaining(['-t', '5']))
    expect(s.at(-1)).toBe('d/f%04d.webp')
    expect(s[s.indexOf('-quality') + 1]).toBe('78')
  })
  it('takes a lower quality for detailed paintings', () => {
    const s = seqArgs('a.mp4', 'd', { quality: 60 })
    expect(s[s.indexOf('-quality') + 1]).toBe('60')
  })
})

describe('loopArgs webm budget', () => {
  it('caps the VP9 bitrate so a clip of known length stays under 3 MB', () => {
    const a = loopArgs('in.mp4', 'out/V5', { seconds: 8 }).webm
    const kbps = parseInt(a[a.indexOf('-b:v') + 1], 10)
    expect(kbps).toBeGreaterThan(0)
    expect((kbps * 1000 * 8) / 8 / 1e6).toBeLessThanOrEqual(3 * 0.92)
  })
})
