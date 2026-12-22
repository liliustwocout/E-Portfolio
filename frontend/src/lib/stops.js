import { clamp01 } from './scroll.js'

const smooth = (t) => t * t * (3 - 2 * t)

// Scroll progress → position along `n` stops: rests at each stop, glides between them.
// `hold` = share of each leg spent resting. `drift` = how much of the leg simply follows the scroll:
// above 0 the scroll never feels dead at a stop, and the glide between stops is gentler.
export function rideAt(p, n, hold = 0.4, drift = 0) {
  if (n < 2) return 0
  const k = clamp01(p) * (n - 1), i = Math.min(n - 2, Math.floor(k))
  return i + (1 - drift) * smooth(clamp01((k - i - hold / 2) / (1 - hold))) + drift * (k - i)
}

// One step of a camera that is pulled towards `target` like a weight on a soft spring: starts gently, never
// overshoots, and never rushes past the cards however hard the wheel is flicked. Units: stops and seconds.
export function follow({ at, speed }, target, dt, { pull = 6.5, top = 1.5 } = {}) {
  const far = target - at, max = top + Math.max(0, Math.abs(far) - 1.5) * 2.5 // catch up when several stops behind
  const v = Math.max(-max, Math.min(max, speed + (pull * pull * far - 2 * pull * speed) * dt))
  const next = at + v * dt
  if (Math.abs(target - next) < 0.0004 && Math.abs(v) < 0.004) return { at: target, speed: 0 }
  return { at: next, speed: v }
}

// Pose of a card `d` stops ahead of the camera: queueing in the depth, facing us, or flying past.
// x / y are in units of the queue offset (--qx, --qy), z in px, turn in degrees.
export function cardPose(d) {
  if (d >= 0) {
    return { x: -Math.min(1, d) - Math.max(0, d - 1) * 0.12, y: -d, z: -1500 * d, turn: 30 * Math.min(1, d), opacity: 1 - clamp01((d - 1.9) / 0.6), haze: clamp01(d) * 0.34 }
  }
  const a = -d
  return { x: a * 1.25, y: a * 0.12, z: 620 * a, turn: -46 * Math.min(1, a), opacity: 1 - clamp01((a - 0.45) / 0.35), haze: 0 }
}
