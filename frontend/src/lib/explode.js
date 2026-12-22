import { clamp01 } from './scroll.js'

// Vertical offset of each E-nose layer when fully open (0 = assembled).
export const LAYERS = { lid: 1.15, sensors: 0.72, esp32: 0.22, pi: -0.4, base: -0.95 }

export const layerY = (name, progress) => LAYERS[name] * clamp01(progress)

// 0 while the model enters from below, 1 once its centre reaches the middle of the screen.
export function explodeProgress({ top, height }, viewportH) {
  const centre = top + height / 2
  return clamp01((viewportH * 0.95 - centre) / (viewportH * 0.4))
}
