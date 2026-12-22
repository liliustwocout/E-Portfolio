import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const vf = (width, lut) => (lut ? `lut3d=${lut},scale=${width}:-2` : `scale=${width}:-2`)
const window = (start, seconds) => [...(start ? ['-ss', String(start)] : []), ...(seconds ? ['-t', String(seconds)] : [])]

// VP9 cap so a clip of known length fits the 3 MB-per-clip budget (75% of it: VP9 overshoots the target a little).
const webmRate = (seconds) => (seconds ? `${Math.floor((3e6 * 8 * 0.75) / seconds / 1000)}k` : '0')

export function loopArgs(input, outBase, { width = 1920, lut = null, seconds = null, start = 0 } = {}) {
  const head = ['-y', ...window(start, seconds), '-i', input, '-vf', vf(width, lut), '-an']
  return {
    mp4: [...head, '-c:v', 'libx264', '-crf', '24', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `${outBase}.mp4`],
    webm: [...head, '-c:v', 'libvpx-vp9', '-crf', '34', '-b:v', webmRate(seconds), '-row-mt', '1', `${outBase}.webm`],
    poster: ['-y', ...window(start, null), '-i', input, '-vf', vf(width, lut), '-frames:v', '1', '-c:v', 'libwebp', '-quality', '78', `${outBase}-poster.webp`],
  }
}

export function seqArgs(input, outDir, { fps = 24, width = 1600, start = 0, seconds = null, lut = null, quality = 78 } = {}) {
  return ['-y', ...window(start, seconds), '-i', input, '-vf', `fps=${fps},${vf(width, lut)}`, '-c:v', 'libwebp', '-quality', String(quality), `${outDir}/f%04d.webp`]
}

export function ffmpeg(args) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', ...args], { encoding: 'utf8' })
  if (r.status !== 0) throw new Error(`ffmpeg failed: ${r.stderr || r.error}`)
}

export async function exportImage(input, outDir, name, { widths = [1280, 1920, 3840] } = {}) {
  const { default: sharp } = await import('sharp')
  fs.mkdirSync(outDir, { recursive: true })
  const meta = await sharp(input).metadata()
  const out = []
  for (const w of widths.filter((w) => w <= meta.width)) {
    const base = path.join(outDir, `${name}-${w}`)
    await sharp(input).resize({ width: w }).avif({ quality: 50 }).toFile(`${base}.avif`)
    await sharp(input).resize({ width: w }).webp({ quality: 78, alphaQuality: 90 }).toFile(`${base}.webp`)
    out.push(`${base}.avif`, `${base}.webp`)
  }
  if (!out.length) {
    const base = path.join(outDir, `${name}-${meta.width}`)
    await sharp(input).avif({ quality: 50 }).toFile(`${base}.avif`)
    await sharp(input).webp({ quality: 78 }).toFile(`${base}.webp`)
    out.push(`${base}.avif`, `${base}.webp`)
  }
  return out
}

export function parseFlags(argv) {
  const pos = []
  const flags = {}
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) flags[argv[i].slice(2)] = argv[i + 1]?.startsWith('--') || argv[i + 1] === undefined ? true : argv[++i]
    else pos.push(argv[i])
  }
  return { pos, flags }
}

export const LUTS = { outdoor: 'scripts/media/luts/outdoor.cube', tunnel: 'scripts/media/luts/tunnel.cube' }
