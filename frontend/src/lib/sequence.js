export function nearestLoaded(loaded, idx) {
  // Prefer the closest earlier frame (scrubbing forward shows the past, never the future).
  for (let i = Math.min(idx, loaded.length - 1); i >= 0; i--) if (loaded[i]) return i
  for (let i = idx + 1; i < loaded.length; i++) if (loaded[i]) return i
  return -1
}

// 'seq/V3/f{0001}.webp', 3 → ['seq/V3/f0001.webp', 'seq/V3/f0002.webp', 'seq/V3/f0003.webp']
export function sequenceFrames(pattern, count) {
  const m = pattern.match(/\{(\d+)\}/)
  if (!m) return [pattern]
  const width = m[1].length
  const start = Number(m[1])
  return Array.from({ length: count }, (_, i) => pattern.replace(m[0], String(start + i).padStart(width, '0')))
}

// Frame position for a progress 0–1: whole part = frame, fraction = how far towards the next one.
export function framePosition(progress, count) {
  return Math.min(1, Math.max(0, progress)) * Math.max(0, count - 1)
}

// Layers to paint for a fractional position. A forward-moving clip grows by `zoom.scale` per frame, so the
// current frame grows towards the next one while the next fades in at a matching size: smooth at any speed.
// zoom.scale is sampled once every zoom.every frames.
export function blendLayers(pos, zoom) {
  const i = Math.floor(pos), t = pos - i
  if (t < 0.01) return [{ frame: i, scale: 1, alpha: 1 }]
  const s = zoom ? growth(i, zoom) : 1
  return [{ frame: i, scale: s ** t, alpha: 1 }, { frame: i + 1, scale: s ** (t - 1), alpha: t }]
}

function growth(i, { scale, every }) {
  const k = Math.min(i / every, scale.length - 1)
  const a = Math.floor(k), b = Math.min(a + 1, scale.length - 1)
  return scale[a] + (scale[b] - scale[a]) * (k - a)
}
