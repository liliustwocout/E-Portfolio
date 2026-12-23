import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { content } from '../content/index.js'
import ProjectDetail from './ProjectDetail.jsx'

const billiard = content.projects.find((p) => p.id === 'smartbilliard')
const enose = content.projects.find((p) => p.id === 'enose')

describe('ProjectDetail', () => {
  it('shows the title and every section', () => {
    render(<ProjectDetail project={billiard} onClose={() => {}} />)
    expect(screen.getByRole('heading', { level: 2, name: 'SmartBilliard' })).toBeInTheDocument()
    for (const h of ['Role', 'Period', 'Problem', 'Approach', 'Results']) {
      expect(screen.getByRole('heading', { name: h })).toBeInTheDocument()
    }
  })
  it('links to the GitHub repo', () => {
    render(<ProjectDetail project={billiard} onClose={() => {}} />)
    expect(screen.getByRole('link', { name: /github/i })).toHaveAttribute('href', 'https://github.com/liliustwocout/SmartBilliard')
  })
  it('closes on Escape', () => {
    const onClose = vi.fn()
    render(<ProjectDetail project={billiard} onClose={onClose} />)
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onClose).toHaveBeenCalled()
  })
  it('has no demo or GitHub link when the project has none', () => {
    render(<ProjectDetail project={enose} onClose={() => {}} />)
    expect(screen.queryByRole('link', { name: /demo/i })).toBeNull()
    expect(screen.queryByRole('link', { name: /github/i })).toBeNull()
  })
  it('opens a picked thing from the display table in the album', () => {
    render(<ProjectDetail project={billiard} onClose={() => {}} />)
    const [spot] = screen.getAllByRole('button', { name: /catalogue, page 1/i })
    fireEvent.click(spot)
    expect(screen.getByRole('dialog', { name: 'Photo album' })).toHaveTextContent('Catalogue, page 1: cover')
  })
  it('plays the film when the laptop on the table is picked', () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
    Element.prototype.scrollIntoView = vi.fn()
    render(<ProjectDetail project={billiard} onClose={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: /intro film/i }))
    expect(play).toHaveBeenCalled()
    expect(screen.queryByRole('dialog', { name: 'Photo album' })).toBeNull()
    play.mockRestore()
    delete Element.prototype.scrollIntoView
  })
  it('shows a small project on a laptop, without headings it has nothing to say under', () => {
    const quest = content.projects.find((p) => p.id === 'mojigoi')
    const { container } = render(<ProjectDetail project={quest} onClose={() => {}} />)
    expect(container.querySelector('.device--laptop [data-slot="P5.mojigoi.shot-1"]')).not.toBeNull()
    expect(container.querySelectorAll('.pd__gallery button')).toHaveLength(4)
    expect(screen.queryByRole('heading', { name: 'Problem' })).toBeNull()
    expect(screen.getByRole('heading', { name: 'Stack' })).toBeInTheDocument()
  })
  it('is a modal dialog', () => {
    render(<ProjectDetail project={billiard} onClose={() => {}} />)
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true')
  })
})
