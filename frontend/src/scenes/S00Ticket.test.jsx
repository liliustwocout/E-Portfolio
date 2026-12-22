import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LangProvider } from '../lib/LangContext.jsx'
import S00Ticket from './S00Ticket.jsx'

const renderIn = (lang, ui) => {
  localStorage.setItem('lang', lang)
  return render(<LangProvider>{ui}</LangProvider>)
}

beforeEach(() => vi.useFakeTimers())
afterEach(() => { vi.useRealTimers(); localStorage.clear() })

describe('S00Ticket', () => {
  it('prints the name and the Vietnamese route', () => {
    renderIn('vi', <S00Ticket progress={0.2} onDone={() => {}} />)
    expect(screen.getByText('LÊ PHẠM THÀNH ĐẠT')).toBeInTheDocument()
    expect(screen.getByText('HÀ NỘI → TƯƠNG LAI')).toBeInTheDocument()
  })
  it('prints the English route and today in the chosen language', () => {
    renderIn('en', <S00Ticket progress={0.2} onDone={() => {}} />)
    expect(screen.getByText('HANOI → FUTURE')).toBeInTheDocument()
    expect(screen.getByText(new Date().toLocaleDateString('en'))).toBeInTheDocument()
  })
  it('exposes loading progress', () => {
    renderIn('en', <S00Ticket progress={0.42} onDone={() => {}} />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '42')
  })
  it('waits short of the platform while files are still loading', () => {
    const onDone = vi.fn()
    renderIn('en', <S00Ticket progress={0.5} onDone={onDone} />)
    act(() => vi.advanceTimersByTime(8000))
    expect(screen.getByText('50%')).toBeInTheDocument()
    expect(onDone).not.toHaveBeenCalled()
  })
  it('calls onDone after the punch animation once loaded', () => {
    const onDone = vi.fn()
    renderIn('en', <S00Ticket progress={1} onDone={onDone} />)
    // Even when everything is cached the train gets its two seconds to pull in.
    act(() => vi.advanceTimersByTime(1900))
    expect(screen.getByText('Pulling in…')).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(300))
    expect(screen.getByText('All aboard!')).toBeInTheDocument()
    expect(onDone).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(2200))
    expect(onDone).toHaveBeenCalledTimes(1)
  })
})
