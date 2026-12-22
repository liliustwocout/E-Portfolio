#!/usr/bin/env node
// Writes the two 17³ grading LUTs used by encode-loop / extract-seq.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const N = 17
const clamp = (v) => Math.min(1, Math.max(0, v))
const luma = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b

export const grades = {
  // Bright summer: lift shadows ~5%, +15% saturation on greens/cyans (+5% elsewhere), warm highlights.
  outdoor(r, g, b) {
    ;[r, g, b] = [r, g, b].map((v) => 0.05 + 0.95 * v)
    const y = luma(r, g, b)
    const greenish = clamp((g - Math.max(r * 0.9, b * 0.6)) * 4)
    const sat = 1.05 + 0.1 * greenish
    ;[r, g, b] = [r, g, b].map((v) => y + (v - y) * sat)
    const hi = y * y
    return [clamp(r + 0.03 * hi), clamp(g + 0.01 * hi), clamp(b - 0.02 * hi)]
  },
  // Underground: ~25% darker, cool teal cast, deep navy blacks.
  tunnel(r, g, b) {
    const y = luma(r, g, b)
    ;[r, g, b] = [r * 0.62, g * 0.78, b * 0.82]
    const shadow = 1 - y
    return [clamp(r + 0.043 * shadow * 0.6), clamp(g + 0.07 * shadow * 0.6 + 0.03 * y), clamp(b + 0.125 * shadow * 0.6 + 0.04 * y)]
  },
}

export function cube(name, fn) {
  const lines = [`TITLE "${name}"`, `LUT_3D_SIZE ${N}`]
  for (let bi = 0; bi < N; bi++) for (let gi = 0; gi < N; gi++) for (let ri = 0; ri < N; ri++) {
    lines.push(fn(ri / (N - 1), gi / (N - 1), bi / (N - 1)).map((v) => v.toFixed(6)).join(' '))
  }
  return lines.join('\n') + '\n'
}

const here = path.dirname(fileURLToPath(import.meta.url))
for (const [name, fn] of Object.entries(grades)) fs.writeFileSync(path.join(here, 'luts', `${name}.cube`), cube(name, fn))
console.log('LUTs written:', Object.keys(grades).join(', '))
