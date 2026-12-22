import { clamp01 } from './scroll.js'

const smooth = (t) => t * t * (3 - 2 * t)

// The part of a picture that `object-fit: cover` shows, top aligned: [left, top, width, height] as shares of the picture.
export function coverBox(w, h, aspect, focusX = 0.5) {
  const box = w / h
  if (box > aspect) return [0, 0, 1, aspect / box]
  const wide = box / aspect
  return [(1 - wide) * focusX, 0, wide, 1]
}

// Diving into the clouds, back to front. x / y = centre in % of the stage, w = width in % of the longer side.
// Each one rises from below the screen; the near ones start later, travel further and grow more.
export const BANKS = [
  { src: 'cloud-c', w: 62, from: [4, 128], to: [14, 74], grow: 1.12, at: 0, end: 0.6 },
  { src: 'cloud-a', w: 66, from: [100, 132], to: [88, 68], grow: 1.12, at: 0.05, end: 0.66 },
  { src: 'cloud-b', w: 58, from: [52, 142], to: [47, 80], grow: 1.15, at: 0.12, end: 0.74 },
  { src: 'bank', w: 128, from: [38, 168], to: [46, 60], grow: 1.16, at: 0.2, end: 0.88 },
  { src: 'cloud-d', w: 84, from: [-14, 150], to: [6, 30], grow: 1.2, at: 0.3, end: 0.94 },
  { src: 'bank', w: 176, from: [70, 210], to: [56, 44], grow: 1.2, at: 0.36, end: 1, flip: true },
]

// Where a bank is at `dive` (0–1). null while it is still below the screen.
export function bankPose({ from, to, grow, at, end }, dive) {
  const t = clamp01((dive - at) / (end - at))
  if (t <= 0) return null
  const k = smooth(t)
  return { x: from[0] + (to[0] - from[0]) * k, y: from[1] + (to[1] - from[1]) * k, scale: 1 + (grow - 1) * k }
}
