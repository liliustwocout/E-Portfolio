// Holds a frame sequence: every file is downloaded, but only the frames around the current position are kept
// unpacked, and unpacking happens off the main thread. Drawing a frame then costs nothing but the drawing.
const AHEAD = 7, BEHIND = 4, KEEP = 16, LOADS = 6, DECODES = 3

export function createFrameBank(urls, ready) {
  const blobs = [], frames = [], asked = new Set(), unpacking = new Set()
  let at = 0, dir = 1, loading = 0, dead = false
  const stop = new AbortController()
  const wanted = () => {
    const [back, front] = dir > 0 ? [BEHIND, AHEAD] : [AHEAD, BEHIND], list = []
    for (let i = Math.max(0, Math.floor(at) - back); i <= Math.min(urls.length - 1, Math.ceil(at) + front); i++) list.push(i)
    return list.sort((a, b) => Math.abs(a - at) - Math.abs(b - at))
  }
  const unpack = async (i) => {
    unpacking.add(i)
    try {
      const frame = await createImageBitmap(blobs[i])
      if (dead) return frame.close()
      frames[i] = frame
      trim()
      if (frames[i]) ready(i)
    } catch { /* a broken file: its neighbours stand in */ blobs[i] = null } finally { unpacking.delete(i); if (!dead) pump() }
  }
  const load = async (i) => {
    asked.add(i); loading++
    try {
      const r = await fetch(urls[i], { signal: stop.signal })
      if (r.ok) blobs[i] = await r.blob()
    } catch { /* offline or closed */ } finally { loading--; if (!dead) pump() }
  }
  // Farthest frames go first, so after a jump the old picture stays until a new one is there.
  const trim = (keep = KEEP) => {
    const held = Object.keys(frames).map(Number).filter((i) => frames[i]).sort((a, b) => Math.abs(b - at) - Math.abs(a - at))
    for (const i of held.slice(0, Math.max(0, held.length - keep))) { frames[i].close(); delete frames[i] }
  }
  function pump() {
    // Every other frame first, nearest first: a rough ride soon, a fine one later.
    while (loading < LOADS && asked.size < urls.length) {
      let best = -1, score = Infinity
      for (let i = 0; i < urls.length; i++) {
        const s = Math.abs(i - at) + (i % 2) * 1000
        if (!asked.has(i) && s < score) { best = i; score = s }
      }
      load(best)
    }
    for (const i of wanted()) if (unpacking.size < DECODES && blobs[i] && !frames[i] && !unpacking.has(i)) unpack(i)
  }
  pump()
  return {
    frames,
    want(pos) { if (pos !== at) dir = pos > at ? 1 : -1; at = pos; pump() },
    rest() { trim(1) }, // off screen: give the memory back
    close() { dead = true; stop.abort(); trim(0) },
  }
}
