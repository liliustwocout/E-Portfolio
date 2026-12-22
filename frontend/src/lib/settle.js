// Where things come to rest when the visitor lets go halfway.

// A row dragged from card `from` to `at`: the nearest card, but a clear swipe always moves on by at least one.
export function landing(from, at, last) {
  const near = Math.round(at)
  const to = near === from && Math.abs(at - from) > 0.12 ? from + Math.sign(at - from) : near
  return Math.max(0, Math.min(last, to))
}

// Page scrolls `spans` = [start, end] are the openings between two scenes: nothing fills the screen there. Stopping inside
// one carries on the way the visitor was going; `null` when the page already rests on a whole scene.
export function restPoint(y, spans, way, slack = 1) {
  const s = spans.find(([a, b]) => y > a + slack && y < b - slack)
  if (!s) return null
  const done = (y - s[0]) / (s[1] - s[0])
  return (way < 0 ? done > 0.94 : done > 0.06) ? s[1] : s[0]
}
