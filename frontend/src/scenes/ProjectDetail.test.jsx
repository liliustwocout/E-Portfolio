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
  it('is a modal dialog', () => {
    render(<ProjectDetail project={billiard} onClose={() => {}} />)
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true')
  })
})
