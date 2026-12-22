import { act, fireEvent, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import VideoFrame from './VideoFrame.jsx'

let ioCallback
beforeEach(() => {
  window.IntersectionObserver = class {
    constructor(cb) { ioCallback = cb }
    observe() {}
    disconnect() {}
    unobserve() {}
  }
})
afterEach(() => vi.restoreAllMocks())

const setInView = (v) => act(() => ioCallback([{ isIntersecting: v }]))

describe('VideoFrame', () => {
  it('plays when in view and pauses when out of view', () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
    render(<VideoFrame src="/v.mp4" poster="/p.webp" />)
    setInView(true)
    expect(play).toHaveBeenCalled()
    setInView(false)
    expect(pause).toHaveBeenCalled()
  })

  it('shows the poster when autoplay is blocked', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValue(Object.assign(new Error('blocked'), { name: 'NotAllowedError' }))
    const { container } = render(<VideoFrame src="/v.mp4" poster="/p.webp" />)
    setInView(true)
    await act(async () => {})
    expect(container.querySelector('img[src="/p.webp"]')).not.toBeNull()
  })

  it('falls back to the poster when the video errors', () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
    const { container } = render(<VideoFrame src="/missing.mp4" poster="/p.webp" />)
    fireEvent.error(container.querySelector('video'))
    expect(container.querySelector('[data-state="poster"]')).not.toBeNull()
  })
})
