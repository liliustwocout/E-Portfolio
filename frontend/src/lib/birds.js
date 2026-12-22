// Flocks for the hero sky. Units are pixels of the stage; `near` (0–1) sets size, speed and colour.
const pick = (rnd, a, b) => a + rnd() * (b - a)

export function makeFlock(w, h, rnd = Math.random) {
  const near = rnd() ** 1.6
  const dir = rnd() < 0.5 ? -1 : 1
  const n = near > 0.75 ? 1 + Math.floor(rnd() * 2) : 3 + Math.floor(rnd() * 8)
  const size = 8 + near * 26 // half the wingspan
  const vee = rnd() < 0.55
  const birds = Array.from({ length: n }, (_, i) => {
    const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1
    return {
      dx: vee ? -row * size * 2.6 : pick(rnd, -1, 1) * size * n * 0.9,
      dy: vee ? side * row * size * 1.1 : pick(rnd, -1, 1) * size * 3.5,
      phase: rnd() * 6.28, beat: pick(rnd, 7, 10) - near * 3.5, scale: pick(rnd, 0.82, 1.1),
    }
  })
  const span = Math.max(...birds.map((b) => Math.abs(b.dx))) + size * 2
  return { near, dir, size, birds, span, x: dir > 0 ? -span : w + span, y: h * pick(rnd, 0.08, 0.42), climb: pick(rnd, -7, 3), speed: 34 + near * 95 + rnd() * 18, wave: rnd() * 6.28 }
}

export const gone = (f, w) => (f.dir > 0 ? f.x > w + f.span : f.x < -f.span)

// Wing lift −1…1: a few beats, then a glide with the wings held a little up.
export function wing(t, { beat, phase }) {
  const cycle = (t * 0.22 + phase) % 1
  const glide = cycle > 0.68 ? Math.min(1, (cycle - 0.68) / 0.06, (1 - cycle) / 0.06) : 0
  return Math.sin(t * beat + phase) * (1 - glide) + 0.28 * glide
}
