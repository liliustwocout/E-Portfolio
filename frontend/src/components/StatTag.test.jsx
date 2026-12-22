import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

let reduced = true
vi.mock('../hooks/useReducedMotion.js', () => ({ default: () => reduced, prefersReducedMotion: () => reduced }))
const { default: StatTag } = await import('./StatTag.jsx')

describe('StatTag', () => {
  beforeEach(() => { reduced = true })
  afterEach(() => vi.useRealTimers())

  it('shows the final value at once under reduced motion', () => {
    render(<StatTag value={3.57} decimals={2} label="Score" />)
    expect(screen.getByTestId('stat-value')).toHaveTextContent(/^3\.57$/)
  })
  it('appends the suffix and prepends the prefix', () => {
    render(<StatTag value={94.18} decimals={2} suffix="%" prefix="~" label="accuracy" />)
    expect(screen.getByTestId('stat-value').textContent).toBe('~94.18%')
  })
  it('shows text values as they are', () => {
    render(<StatTag value="N3" label="JLPT" />)
    expect(screen.getByTestId('stat-value').textContent).toBe('N3')
  })
  it('counts up to the value when it comes into view', () => {
    reduced = false
    vi.useFakeTimers()
    let fire
    window.IntersectionObserver = class { constructor(cb) { fire = cb } observe() {} disconnect() {} }
    render(<StatTag value={705} label="TOEIC" />)
    expect(screen.getByTestId('stat-value').textContent).toBe('0')
    act(() => { fire([{ isIntersecting: true }]) })
    act(() => { vi.advanceTimersByTime(1400) })
    expect(screen.getByTestId('stat-value').textContent).toBe('705')
  })
})
