import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Lightbox from './Lightbox.jsx'

describe('Lightbox', () => {
  it('moves with arrow keys and closes with Escape', () => {
    const onClose = vi.fn()
    render(<Lightbox items={['P7.ha-giang.album-1', 'P7.ha-giang.album-2']} index={0} onClose={onClose} />)
    expect(screen.getByText('1 / 2')).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(screen.getByText('2 / 2')).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(screen.getByText('1 / 2')).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onClose).toHaveBeenCalled()
  })
  it('is a modal dialog', () => {
    render(<Lightbox items={['P7.ha-giang.album-1']} index={0} onClose={() => {}} />)
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true')
  })
})
