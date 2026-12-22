// The mist of SceneMist's shader, worked out on the processor for browsers without WebGL. Small on purpose: mist has
// no detail that would be missed once it is stretched over the screen.
const fract = (x) => x - Math.floor(x)
const hash = (x, y) => { let a = fract(x * 123.34), b = fract(y * 345.45); const k = a * (a + 34.345) + b * (b + 34.345); a += k; b += k; return fract(a * b) }
const noise = (x, y) => {
  const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j
  f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g)
  const p = hash(i, j), q = hash(i, j + 1)
  return (p + (hash(i + 1, j) - p) * f) * (1 - g) + (q + (hash(i + 1, j + 1) - q) * f) * g
}
const fbm = (x, y, n = 4) => {
  let v = 0, a = 0.5
  for (let i = 0; i < n; i++) { v += a * noise(x, y); const u = 1.6 * x - 1.2 * y + 7.3; y = 1.2 * x + 1.6 * y + 7.3; x = u; a *= 0.5 }
  return v
}
const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

// Fills RGBA `data` (w × h). Same inputs as the shader's uniforms.
export function paintMist(data, w, h, { time, mode = 0, at = [0.5, 0.5], seam, reach, flow, light, shade }) {
  const wide = w / h, thick = Math.max(reach, 0.001)
  for (let j = 0, o = 0; j < h; j++) {
    const qy = (j + 0.5) / h
    for (let i = 0; i < w; i++, o += 4) {
      const qx = (i + 0.5) / w
      let d = mode < 1 ? Math.abs(qy - seam)
        : mode < 2 ? Math.abs(Math.hypot((qx - at[0]) * wide, qy - at[1]) - seam)
          : mode < 3 ? Math.abs(Math.abs(qx - 0.5) * wide - seam)
            : mode < 4 ? Math.abs(qx * wide - seam)
              : Math.abs(Math.abs(qy - 0.5) - seam)
      d /= thick
      if (d > 2.7) { data[o + 3] = 0; continue }
      const x = qx * wide * 2.3 + time * 0.05, y = (1 - qy) * 2.3 - flow
      const wx = fbm(x + time * 0.04, y + time * 0.04, 3), wy = fbm(x + 5.2 - time * 0.03, y + 5.2 - time * 0.03, 3)
      const n = step(0.2, 0.8, fbm(x + wx * 1.5, y + wy * 1.5))
      d -= (wx - 0.42) * 1.9 + (wy - 0.5) * 0.8
      const a = step(0, 0.5, 1.45 - d * 1.3 - n * 0.95)
      if (a <= 0) { data[o + 3] = 0; continue }
      const up = step(0.2, 0.8, fbm(x + wx * 1.5 - 0.12, y + wy * 1.5 + 0.2))
      const l = Math.min(1, Math.max(0, 0.62 + (n - up) * 1.1 - n * 0.28 + wy * 0.25))
      for (let k = 0; k < 3; k++) data[o + k] = 255 * (shade[k] + (light[k] - shade[k]) * l)
      data[o + 3] = 255 * a
    }
  }
}
