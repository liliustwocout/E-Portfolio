// The night sky over the last stop: fixed stars that twinkle, and shooting stars now and then.
const rand = (a, b, r) => a + (b - a) * r()

export function makeStars(n, r = Math.random) {
  // Denser towards the top; the hill on the right hides the lower part anyway.
  return Array.from({ length: n }, () => ({ x: r(), y: r() ** 1.5 * 0.62, size: rand(0.6, 1.9, r), phase: r() * 6.28, pace: rand(0.6, 2.2, r) }))
}

export function makeMeteor(w, h, from, r = Math.random) {
  const speed = rand(0.75, 1.25, r) * w, slope = rand(0.28, 0.5, r), dir = from ? (from.x < w / 2 ? 1 : -1) : r() < 0.7 ? -1 : 1
  return {
    x: from?.x ?? (dir < 0 ? rand(0.45, 1, r) : rand(0, 0.4, r)) * w, y: from?.y ?? rand(0.02, 0.22, r) * h,
    vx: dir * speed, vy: speed * slope, life: rand(0.7, 1.15, r), age: 0, tail: rand(0.1, 0.18, r) * w,
  }
}

// Brightness over a meteor's life: flares up, burns, fades.
export const burn = (m) => Math.max(0, Math.sin(Math.PI * Math.min(1, m.age / m.life)) ** 0.7)
