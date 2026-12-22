// Frame maths of the S01 passengers (sprite strips cut by scripts/art/cut_passengers.py).
export const IDLE_FPS = 6
export const ACT_FPS = 10

// Resting: loops for ever. Whole drawings only, blending two of them shows double ears and tails.
export function idleAt(ms, count, reduced = false) {
  if (reduced || count < 2) return 0
  return ((Math.floor((ms / 1000) * IDLE_FPS) % count) + count) % count
}

// Greeting: plays once. null once it is over.
export function actAt(ms, count) {
  const f = Math.floor((ms / 1000) * ACT_FPS)
  return f >= 0 && f < count ? f : null
}

// Where frame i lies in its strip.
export const cell = (i, { cols, w, h }) => [(i % cols) * w, Math.floor(i / cols) * h]

// Who greets next when nobody is touching them: never the same one twice in a row.
export function nextGreeter(last, count, r = Math.random()) {
  if (count < 2) return 0
  const k = Math.min(count - 2, Math.floor(r * (count - 1)))
  return last >= 0 && k >= last ? k + 1 : k
}

// How far a speech bubble has to slide so it stays on screen (right side leaves room for the route map).
// The tail keeps pointing at the speaker, so the bubble never slides further than its own rounded end.
export function bubbleShift(centre, width, screen, left = 12, right = screen > 700 ? 64 : 34) {
  const half = width / 2
  const want = Math.max(left + half, Math.min(screen - right - half, centre)) - centre
  const most = Math.max(0, half - 34)
  return Math.round(Math.max(-most, Math.min(most, want)))
}
