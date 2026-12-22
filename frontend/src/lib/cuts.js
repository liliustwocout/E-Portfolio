const clamp01 = (x) => Math.min(1, Math.max(0, x))

// How each scene opens over the one before it. The next section overlaps the previous one, whose stage
// stays pinned underneath while the opening grows. `at` = centre of the opening, as shares of the screen.
export const CUT = 0.85 // scroll length of an opening, in screen heights
export const CUTS = {
  s02: { shape: 'circle', at: [0.5, 0.44] }, // through the carriage window
  s03: { shape: 'split' }, // the clouds part
  s04: { shape: 'circle', at: [0.5, 0.56] }, // the tunnel mouth
  s05: { shape: 'circle', at: [0.5, 0.56] }, // light at the end of the tunnel
  s06: { shape: 'lids' }, // eyes open on the festival
  s07: { shape: 'train' }, // a train rushes past and pulls the coast in
  s08: { shape: 'frame' }, // the carriage window closes in around the coast
  s09: { shape: 'circle', at: [0.757, 0.12] }, // the lighthouse lamp
}

export const ease = (t) => t * t * (3 - 2 * t)

// Pixels of scroll a section spends opening, and being opened over. Read from its overlap (see .cut in cuts.css).
// Asked for on every scroll frame, and the answer only changes with the window: measured once per window size.
const spans = new WeakMap()
export function cutSpan(section) {
  const px = (el) => {
    if (!el?.classList?.contains('cut')) return 0
    const size = `${window.innerWidth}x${window.innerHeight}`, known = spans.get(el)
    if (known?.size === size) return known.len
    const m = -parseFloat(getComputedStyle(el).marginTop)
    if (!(m > 0)) return 0
    const len = (m * CUT) / (1 + CUT)
    spans.set(el, { size, len })
    return len
  }
  return { in: px(section), out: px(section?.nextElementSibling) }
}

const far = ([x, y], w, h) => Math.hypot(Math.max(x, 1 - x) * w, Math.max(y, 1 - y) * h)

// Where the edge of the opening is, in screen heights: what the mist hugs. mode: 1 ring, 2 left+right, 3 upright, 4 top+bottom.
export function cutEdge({ shape, at = [0.5, 0.5] }, open, w, h) {
  const o = ease(clamp01(open))
  if (shape === 'circle') return { mode: 1, at, rad: (o * far(at, w, h) * 1.12) / h }
  if (shape === 'split') return { mode: 2, at, rad: (o * 0.56 * w) / h }
  if (shape === 'train') return { mode: 3, at, rad: (trainAt(open, w, h).edge) / h }
  if (shape === 'lids') return { mode: 4, at, rad: o * 0.56 }
  return null
}

// The passing train: left edge and size of the picture, and the line it drags the next scene in along.
export function trainAt(open, w, h) {
  const height = h * 0.78, width = height * 3.74
  const front = clamp01(open) * (w + width)
  return { left: front - width, width, height, edge: Math.min(w, Math.max(0, front - width * 0.42)) }
}

// Which scenes nobody can see: off the screen, still shut, or under a next scene that has fully opened.
// `boxes` = [{ top, bottom }], `open` = how far each one has opened.
export const unseen = (boxes, open, h) => boxes.map((b, i) => !b || b.bottom <= 0 || b.top >= h || open[i] <= 0 || (i + 1 < boxes.length && open[i + 1] >= 1 && boxes[i + 1]?.top <= 0))

// CSS clip for the opening, `y` pixels into the section.
export function cutClip(cut, open, y, w, h) {
  if (open <= 0) return 'inset(50%)'
  if (open >= 1 || cut.shape === 'frame') return 'none'
  const e = cutEdge(cut, open, w, h), r = e.rad * h, n = (v) => `${v.toFixed(1)}px`
  if (cut.shape === 'circle') return `circle(${n(r)} at ${n(e.at[0] * w)} ${n(y + e.at[1] * h)})`
  if (cut.shape === 'split') return `inset(0 ${n(Math.max(0, w / 2 - r))})`
  if (cut.shape === 'train') return `inset(0 ${n(Math.max(0, w - r))} 0 0)`
  const top = y + h / 2 - r, bottom = y + h / 2 + r
  return `polygon(0 ${n(top)}, 100% ${n(top)}, 100% ${n(bottom)}, 0 ${n(bottom)})`
}
