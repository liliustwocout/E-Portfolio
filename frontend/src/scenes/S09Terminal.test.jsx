import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LangProvider } from '../lib/LangContext.jsx'
import S09Terminal from './S09Terminal.jsx'

const EMAIL = 'datpltn205@gmail.com'
const writeText = vi.fn(() => Promise.resolve())
beforeEach(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true }) })
afterEach(() => { localStorage.clear(); writeText.mockClear() })
const renderIn = (lang) => { localStorage.setItem('lang', lang); return render(<LangProvider><S09Terminal /></LangProvider>) }

describe('S09Terminal', () => {
  it('links to email, LinkedIn and GitHub', () => {
    renderIn('en')
    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'))
    expect(hrefs).toContain(`mailto:${EMAIL}`)
    expect(hrefs).toContain('https://www.linkedin.com/in/th%C3%A0nh-%C4%91%E1%BA%A1t-0ba998369/')
    expect(hrefs).toContain('https://github.com/liliustwocout')
  })
  it('copies the email and says so', async () => {
    renderIn('vi')
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /copy email/i })) })
    expect(writeText).toHaveBeenCalledWith(EMAIL)
    expect(screen.getByRole('status')).toHaveTextContent('Đã copy')
  })
  it('says Copied in English', async () => {
    renderIn('en')
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /copy email/i })) })
    expect(screen.getByRole('status')).toHaveTextContent('Copied')
  })
  it('disables the CV download while the CV is a placeholder', () => {
    renderIn('en')
    expect(screen.getByRole('link', { name: /cv/i })).toHaveAttribute('aria-disabled', 'true')
  })
})
