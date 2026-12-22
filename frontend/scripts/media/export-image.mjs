#!/usr/bin/env node
// npm run media:img -- <input> <code>/<layer> [--widths 1280,1920,3840] [--out dir]
import path from 'node:path'
import { exportImage, parseFlags } from './lib.mjs'

const { pos: [input, target], flags } = parseFlags(process.argv.slice(2))
if (!input || !target) { console.error('usage: export-image <input> <code>/<layer>'); process.exit(2) }
const [code, name] = target.split('/')
const widths = flags.widths ? String(flags.widths).split(',').map(Number) : undefined
const files = await exportImage(input, path.join(flags.out || 'public/media/img', code), name || code, widths ? { widths } : {})
console.log(files.join('\n'))
