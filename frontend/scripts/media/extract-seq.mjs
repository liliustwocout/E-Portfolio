#!/usr/bin/env node
// npm run media:seq -- <input> <code> [--start s] [--seconds s] [--fps 24] [--width 1600] [--lut tunnel] [--quality 78] [--out dir]
import fs from 'node:fs'
import path from 'node:path'
import { LUTS, ffmpeg, parseFlags, seqArgs } from './lib.mjs'

const { pos: [input, code], flags } = parseFlags(process.argv.slice(2))
if (!input || !code) { console.error('usage: extract-seq <input> <code>'); process.exit(2) }
const dir = path.join(flags.out || 'public/media/seq', code)
fs.rmSync(dir, { recursive: true, force: true })
fs.mkdirSync(dir, { recursive: true })
ffmpeg(seqArgs(input, dir.replaceAll('\\', '/'), {
  fps: Number(flags.fps || 24), width: Number(flags.width || 1600), start: Number(flags.start || 0),
  seconds: flags.seconds ? Number(flags.seconds) : null, lut: flags.lut ? LUTS[flags.lut] : null, quality: Number(flags.quality || 78),
}))
const files = fs.readdirSync(dir)
const kb = files.reduce((s, f) => s + fs.statSync(path.join(dir, f)).size, 0) / 1024
console.log(`${dir}: ${files.length} frames, ${(kb / 1024).toFixed(1)} MB  (media.json src: "/media/seq/${code}/f{0001}.webp", count: ${files.length})`)
