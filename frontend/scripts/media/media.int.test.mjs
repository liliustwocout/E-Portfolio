// @vitest-environment node
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'media-'))
const clip = path.join(tmp, 'src.mp4')
const node = (script, args) => spawnSync('node', [`scripts/media/${script}`, ...args], { encoding: 'utf8' })

beforeAll(() => {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', 'testsrc=duration=2:size=640x360:rate=24', '-pix_fmt', 'yuv420p', clip])
  expect(r.status).toBe(0)
})

describe('media CLIs', () => {
  it('encode-loop writes mp4, webm and a poster', () => {
    const r = node('encode-loop.mjs', [clip, 'T1', '--out', tmp, '--width', '640', '--lut', 'outdoor'])
    expect(r.status, r.stderr).toBe(0)
    for (const f of ['T1.mp4', 'T1.webm', 'T1-poster.webp']) expect(fs.statSync(path.join(tmp, f)).size).toBeGreaterThan(0)
  }, 60000)

  it('extract-seq writes exactly fps*seconds frames', () => {
    const r = node('extract-seq.mjs', [clip, 'T2', '--out', tmp, '--fps', '12', '--width', '320'])
    expect(r.status, r.stderr).toBe(0)
    const frames = fs.readdirSync(path.join(tmp, 'T2')).sort()
    expect(frames).toHaveLength(24)
    expect(frames[0]).toBe('f0001.webp')
    expect(frames.at(-1)).toBe('f0024.webp')
  }, 60000)

  it('export-image writes only sizes not larger than the source', async () => {
    const { default: sharp } = await import('sharp')
    const png = path.join(tmp, 'wide.png')
    await sharp({ create: { width: 2000, height: 1000, channels: 4, background: { r: 140, g: 210, b: 255, alpha: 1 } } }).png().toFile(png)
    const r = node('export-image.mjs', [png, 'G2/sky', '--out', tmp])
    expect(r.status, r.stderr).toBe(0)
    const dir = path.join(tmp, 'G2')
    expect(fs.existsSync(path.join(dir, 'sky-1280.avif'))).toBe(true)
    expect(fs.existsSync(path.join(dir, 'sky-1920.webp'))).toBe(true)
    expect(fs.existsSync(path.join(dir, 'sky-3840.webp'))).toBe(false)
  }, 60000)
})
