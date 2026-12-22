import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import MediaSlot from './MediaSlot.jsx'

const base = { alt: { en: 'Alt text', vi: 'Chữ thay' }, need: { en: 'Need this', vi: 'Cần cái này' }, spec: 'spec', folder: 'f', fallback: null, poster: null }
const slots = [
  { ...base, id: 'ph', kind: 'video', status: 'placeholder', src: null, aspect: '21/9' },
  { ...base, id: 'img', kind: 'image', status: 'final', src: '/a.webp', aspect: '16/9' },
  { ...base, id: 'vid', kind: 'video', status: 'stock', src: '/v.mp4', aspect: '16/9' },
]

describe('MediaSlot', () => {
  it('renders a sized placeholder with no media element when the slot is empty', () => {
    const { container } = render(<MediaSlot id="ph" slots={slots} />)
    const ph = screen.getByRole('img', { name: /Alt text/ })
    expect(screen.getByText('ph')).toBeInTheDocument()
    expect(container.querySelector('video, img')).toBeNull()
    expect(ph.style.aspectRatio).toBe('21 / 9')
  })
  it('renders a lazy image when the slot has a file', () => {
    const { container } = render(<MediaSlot id="img" slots={slots} />)
    const img = container.querySelector('img')
    expect(img.getAttribute('src')).toBe('/a.webp')
    expect(img.getAttribute('loading')).toBe('lazy')
  })
  it('renders a video when the slot is a video with a file', () => {
    const { container } = render(<MediaSlot id="vid" slots={slots} />)
    expect(container.querySelector('video')).not.toBeNull()
  })
})
