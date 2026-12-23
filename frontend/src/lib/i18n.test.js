import { describe, expect, it } from 'vitest'
import { t } from './i18n.js'

describe('t', () => {
  it('returns the requested language', () => {
    expect(t({ en: 'Hi', vi: 'Chào' }, 'vi')).toBe('Chào')
  })
  it('falls back to en when vi is missing', () => {
    expect(t({ en: 'Hi' }, 'vi')).toBe('Hi')
  })
  it('falls back to en when vi is empty', () => {
    expect(t({ en: 'Hi', vi: '' }, 'vi')).toBe('Hi')
  })
  it('speaks Japanese', () => {
    expect(t({ en: 'Hi', vi: 'Chào', ja: 'やあ' }, 'ja')).toBe('やあ')
  })
  it('passes plain strings through', () => {
    expect(t('plain', 'vi')).toBe('plain')
  })
  it('returns empty string for undefined', () => {
    expect(t(undefined, 'en')).toBe('')
  })
})
