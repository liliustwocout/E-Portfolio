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
  const linesOf = () => screen.getAllByTestId('photo-line')
  const printsOf = (line) => within(line).getAllByRole('button', { hidden: true })

  it('hangs the photos that are there on the line, place by place', () => {
    renderVi()
    expect(linesOf().map((l) => [l.dataset.id, printsOf(l).length])).toEqual([['ha-giang', 3], ['tam-dao', 2], ['ta-xua', 4]])
    expect(printsOf(linesOf()[0]).map((b) => b.textContent)).toEqual(['Bữa trưa trên sông Nho Quế', 'Lô Lô Chải', 'Dốc Thẩm Mã'])
    expect(printsOf(linesOf()[2]).map((b) => b.textContent)).toEqual(['Sống lưng khủng long', 'Trạm mây', 'Thảo nguyên Tà Xùa', 'Ngắm Milky Way'])
  })
  it('opens the very photo that was pressed, among those of its place', () => {
    renderVi()
    fireEvent.click(printsOf(linesOf()[2])[2])
    const box = screen.getByRole('dialog')
    expect(within(box).getByText('3 / 4')).toBeInTheDocument()
    expect(within(box).getByText(/dang tay giữa hoàng hôn/i)).toBeInTheDocument()
  })
  it('keeps the photos of other places out of reach', () => {
    renderVi()
    for (const l of linesOf()) expect(l).toHaveAttribute('inert')
  })
  it('shows every photo at once when motion is reduced', () => {
    const real = window.matchMedia
    window.matchMedia = (q) => ({ matches: q.includes('reduced-motion'), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })
    try {
      renderVi()
      const lines = linesOf()
      expect(lines.flatMap(printsOf)).toHaveLength(9)
      for (const l of lines) expect(l).not.toHaveAttribute('inert')
      expect(lines.flatMap((l) => [...l.querySelectorAll('img')])).toHaveLength(9)
    } finally { window.matchMedia = real }
  })
  it('renders the experiences strip after the windows', () => {
    renderVi()
    const strip = screen.getByTestId('experiences')
    const last = screen.getAllByTestId('travel-window')[2]
    expect(last.compareDocumentPosition(strip) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})
