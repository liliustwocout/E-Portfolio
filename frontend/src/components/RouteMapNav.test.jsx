import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import RouteMapNav from './RouteMapNav.jsx'

const stations = Array.from({ length: 10 }, (_, i) => ({
  id: `s0${i}`,
  label: { en: `Station ${i}`, vi: `Ga ${i}` },
}))

describe('RouteMapNav', () => {
  it('renders one button per station', () => {
    render(<RouteMapNav stations={stations} activeId="s00" onSelect={() => {}} />)
    expect(screen.getAllByRole('button')).toHaveLength(10)
  })
  it('marks the active station', () => {
    render(<RouteMapNav stations={stations} activeId="s03" onSelect={() => {}} />)
    expect(screen.getByRole('button', { name: 'Station 3' })).toHaveAttribute('aria-current', 'step')
    expect(screen.getByRole('button', { name: 'Station 4' })).not.toHaveAttribute('aria-current')
  })
  it('calls onSelect with the station id', () => {
    const onSelect = vi.fn()
    render(<RouteMapNav stations={stations} activeId="s00" onSelect={onSelect} />)
    fireEvent.click(screen.getByRole('button', { name: 'Station 5' }))
    expect(onSelect).toHaveBeenCalledWith('s05')
  })
})
