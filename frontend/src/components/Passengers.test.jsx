import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import CarriageSign from './CarriageSign.jsx'
import Passengers from './Passengers.jsx'
import { PASSENGERS } from '../content/passengers.js'

it('seats every passenger as a button and reports the one touched', () => {
  const onPick = vi.fn()
  render(<Passengers lang="en" reduced active onPick={onPick} />)
  expect(screen.getAllByRole('button')).toHaveLength(PASSENGERS.length)
  expect(screen.queryByRole('status')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Little robot' }))
  expect(onPick).toHaveBeenLastCalledWith('robot')
})
it('lets only the picked passenger speak, in a bubble of its own', () => {
  const { container } = render(<Passengers lang="en" reduced active picked="cat" onPick={() => {}} />)
  const bubble = within(screen.getByRole('status'))
  expect(bubble.getByRole('heading', { name: 'Teaching cameras to see' })).toBeTruthy()
  expect(bubble.getByRole('button', { name: 'Go to this stop' })).toBeTruthy()
  expect(container.querySelector('[data-who="cat"] .bubble')).toBeTruthy()
})
it('keeps the introduction on the board', () => {
  render(<CarriageSign lang="en" />)
  expect(screen.getByRole('heading', { name: 'I am Thành Đạt' })).toBeTruthy()
})
