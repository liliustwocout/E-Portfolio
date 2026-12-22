import { beforeEach, describe, expect, it } from 'vitest'
import { audio } from './audio.js'

describe('audio', () => {
  beforeEach(() => localStorage.clear())
  it('is off by default', () => expect(audio.isEnabled()).toBe(false))
  it('remembers the choice', () => {
    audio.setEnabled(true)
    expect(localStorage.getItem('sound')).toBe('on')
    expect(audio.isEnabled()).toBe(true)
  })
  it('does nothing when disabled', () => {
    audio.setEnabled(false)
    expect(audio.play('ticket')).toBe(false)
  })
})
