import { render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('../lib/webgl.js', () => ({ hasWebGL: () => false }))
const { default: ThreeGate } = await import('./ThreeGate.jsx')

describe('ThreeGate', () => {
  it('shows the fallback slot and no canvas without WebGL', () => {
    const { container } = render(<ThreeGate fallbackSlot="B4.house"><mesh /></ThreeGate>)
    expect(container.querySelector('canvas')).toBeNull()
    expect(container.querySelector('[data-slot="B4.house"]')).not.toBeNull()
  })
})
