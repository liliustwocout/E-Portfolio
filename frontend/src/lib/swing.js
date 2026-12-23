const MAX_LEAN = 4 // degrees

// How far a hanging photo trails behind while the train runs at `v` places a second.
export const leanAt = (v) => Math.max(-MAX_LEAN, Math.min(MAX_LEAN, -v * 3.5)) || 0

// One step of a slow pendulum pulled towards `lean`; `k` sets its pace, so neighbours fall out of step.
export function swing({ a, v }, lean, dt, k = 8) {
  let left = Math.min(dt, 0.1)
  while (left > 1e-6) {
    const h = Math.min(left, 1 / 60)
    v += (k * (lean - a) - 1.7 * v) * h
    a += v * h
    left -= h
  }
  return { a, v }
}

export const isStill = ({ a, v }) => Math.abs(a) < 0.02 && Math.abs(v) < 0.02
