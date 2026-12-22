import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { LangProvider } from '../lib/LangContext.jsx'
import Placeholder from './Placeholder.jsx'

const slot = (alt, need) => ({ id: 'X.a', kind: 'image', aspect: '1/1', alt: { en: alt }, need: { en: need }, spec: '' })

it('does not repeat the label when alt and need are the same text', () => {
  render(<LangProvider><Placeholder slot={slot('Train window', 'Train window')} /></LangProvider>)
  expect(screen.getByRole('img', { name: 'Train window' })).toBeInTheDocument()
})
it('joins alt and need when they differ', () => {
  render(<LangProvider><Placeholder slot={slot('Portrait', 'Upload a 4:5 photo')} /></LangProvider>)
  expect(screen.getByRole('img', { name: 'Portrait — Upload a 4:5 photo' })).toBeInTheDocument()
})
