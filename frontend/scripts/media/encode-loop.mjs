#!/usr/bin/env node
// npm run media:loop -- <input> <code> [--lut outdoor|tunnel] [--width 1920] [--start s] [--seconds s] [--out dir]
import fs from 'node:fs'
import path from 'node:path'
import { LUTS, ffmpeg, loopArgs, parseFlags } from './lib.mjs'

const { pos: [input, code], flags } = parseFlags(process.argv.slice(2))
if (!input || !code) { console.error('usage: encode-loop <input> <code> [--lut outdoor|tunnel]'); process.exit(2) }
const out = flags.out || 'public/media/video'
fs.mkdirSync(out, { recursive: true })
const a = loopArgs(input, path.join(out, code).replaceAll('\\', '/'), {
  width: Number(flags.width || 1920), lut: flags.lut ? LUTS[flags.lut] : null,
  start: Number(flags.start || 0), seconds: flags.seconds ? Number(flags.seconds) : null,
})
ffmpeg(a.mp4); ffmpeg(a.webm); ffmpeg(a.poster)
for (const ext of ['.mp4', '.webm', '-poster.webp']) {
  const f = path.join(out, code + ext)
  console.log(`${f}  ${(fs.statSync(f).size / 1024).toFixed(0)} KB`)
}
