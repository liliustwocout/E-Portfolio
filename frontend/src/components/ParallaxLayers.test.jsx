import { render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('../hooks/useReducedMotion.js', () => ({ default: () => true, prefersReducedMotion: () => true }))
const { default: ParallaxLayers } = await import('./ParallaxLayers.jsx')

describe('ParallaxLayers', () => {
  it('keeps every layer still under reduced motion', () => {
    const { container } = render(
      <ParallaxLayers scrollProgress={0.7} layers={[{ slot: 'G2.sky', depth: 0.05 }, { slot: 'G2.fore', depth: 0.9 }]} />,
    )
    const layers = container.querySelectorAll('[data-depth]')
    expect(layers).toHaveLength(2)
    layers.forEach((l) => expect(l.style.transform).toBe('none'))
  })
})
