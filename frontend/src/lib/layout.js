// Award cards: `VISIBLE` fit on screen at once, the rest slide in from the right.
export const VISIBLE = 3
export const CARD_STEP = 0.305 // distance between cards, as a share of the stage width
const LANTERNS_PER_CARD = 4

// Gaps between the lanterns in lanterns.png: [x, rope y], both as a share of the picture's width.
const GAPS = [[0, 0.0067], [0.0964, 0.028], [0.1838, 0.044], [0.2734, 0.056], [0.3638, 0.063], [0.4546, 0.068], [0.5454, 0.068], [0.6362, 0.064], [0.7266, 0.056], [0.8162, 0.044], [0.9036, 0.028]]

export const stringWidth = (stageW) => (stageW * CARD_STEP * GAPS.length) / LANTERNS_PER_CARD

// Where card i hooks onto the repeating lantern string; y is how far the rope sags there.
export function hookPoint(i, stageW) {
  const k = i * LANTERNS_PER_CARD + 2
  const w = stringWidth(stageW)
  const [x, y] = GAPS[k % GAPS.length]
  return { x: (Math.floor(k / GAPS.length) + x) * w, y: y * w }
}

// Number of steps the row can slide, and the step nearest to a scroll progress.
export const slideSteps = (n) => Math.max(0, n - VISIBLE)
export const stepAt = (p, n) => Math.round(Math.min(1, Math.max(0, p)) * slideSteps(n))

// How far a horizontal track has to slide so its end reaches the viewport's right edge.
export function horizontalDistance(trackWidth, viewportWidth) {
  return Math.max(0, trackWidth - viewportWidth)
}
