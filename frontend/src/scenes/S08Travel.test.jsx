import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LangProvider } from '../lib/LangContext.jsx'

const scrollToId = vi.fn()
vi.mock('../lib/scroll.js', async (orig) => ({ ...(await orig()), scrollToId: (...a) => scrollToId(...a) }))
const { default: S08Travel } = await import('./S08Travel.jsx')

const renderVi = () => { localStorage.setItem('lang', 'vi'); return render(<LangProvider><S08Travel /></LangProvider>) }
afterEach(() => { localStorage.clear(); scrollToId.mockClear() })

describe('S08Travel', () => {
  it('shows the three windows in order', () => {
    renderVi()
    const wins = screen.getAllByTestId('travel-window')
    expect(wins.map((w) => w.dataset.id)).toEqual(['ha-giang', 'tam-dao', 'ta-xua'])
  })
  it('marks Tà Xùa as where the journey began and links back to it', () => {
    renderVi()
    const taXua = screen.getAllByTestId('travel-window')[2]
    expect(within(taXua).getByText(/★ nơi hành trình bắt đầu/i)).toBeInTheDocument()
    fireEvent.click(within(taXua).getByRole('button', { name: /về đầu hành trình/i }))
    expect(scrollToId).toHaveBeenCalledWith('s02', expect.anything())
  })
  it('highlights a window when its stamp is hovered', () => {
    renderVi()
    fireEvent.mouseEnter(screen.getByTestId('stamp-ha-giang'))
    expect(screen.getAllByTestId('travel-window')[0]).toHaveAttribute('data-active', 'true')
  })
  it('opens an album with only the photos that are there', () => {
    renderVi()
    const count = { 'ha-giang': 3, 'tam-dao': 2, 'ta-xua': 4 }
    for (const w of screen.getAllByTestId('travel-window')) {
      fireEvent.click(within(w).getByRole('button', { name: /xem album/i, hidden: true }))
      const box = screen.getByRole('dialog')
      expect(within(box).getByText(`1 / ${count[w.dataset.id]}`)).toBeInTheDocument()
      fireEvent.click(within(box).getByRole('button', { name: /đóng/i }))
    }
  })
  it('renders the experiences strip after the windows', () => {
    renderVi()
    const strip = screen.getByTestId('experiences')
    const last = screen.getAllByTestId('travel-window')[2]
    expect(last.compareDocumentPosition(strip) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})
