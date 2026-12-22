// Mist between scenes: thickest when the seam between two sections is mid-screen, gone when it leaves.
export function mistAt(tops, vh) {
  let best = null
  tops.forEach((top, index) => {
    const y = top / vh
    if (y <= 0 || y >= 1) return
    if (!best || Math.abs(y - 0.5) < Math.abs(best.y - 0.5)) best = { index, y }
  })
  if (!best) return null
  const bell = Math.sin(Math.PI * best.y)
  return { ...best, reach: 0.05 * Math.min(1, bell * 4) + 0.6 * bell ** 1.1 }
}

// Along a growing opening: a band of cloud, nothing at all at both ends of the move.
// A passing train drags a far bigger bank of steam along than the edge of an opening.
export const mistReach = (open, shape) => {
  const o = Math.min(1, Math.max(0, open)), ends = Math.min(1, o / 0.08, (1 - o) / 0.08)
  return ends * (shape === 'train' ? 2.4 : 1) * (0.03 + 0.19 * Math.sin(Math.PI * o) ** 0.8)
}

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
// [lit side, shaded side] of the mist, by the scene being entered.
const TINTS = {
  s04: ['#fff6e6', '#cbb7a0'], // steam at the tunnel mouth
  s05: ['#fff1d8', '#d8b88e'],
  s06: ['#fff4de', '#efb98f'],
  s08: ['#fffaf0', '#e3d3b8'],
  s09: ['#ffe9da', '#c9a6c0'], // dusk
}
export function mistTint(id) {
  const [light, shade] = TINTS[id] || ['#ffffff', '#c3dcef']
  return { light: rgb(light), shade: rgb(shade) }
}
