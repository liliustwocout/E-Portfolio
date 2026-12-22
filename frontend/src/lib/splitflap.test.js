import { describe, expect, it } from 'vitest'
import { SPLITFLAP_CHARSET, boardText, flapSteps } from './splitflap.js'

describe('flapSteps', () => {
  it('walks forward through the charset', () => expect(flapSteps('A', 'C')).toEqual(['B', 'C']))
  it('wraps around the end of the charset', () => {
    const s = flapSteps(':', 'A')
    expect(s.at(-1)).toBe('A')
    expect(s).toContain(' ')
    expect(s.length).toBe(SPLITFLAP_CHARSET.length - SPLITFLAP_CHARSET.indexOf(':') + SPLITFLAP_CHARSET.indexOf('A'))
  })
  it('does nothing when already there', () => expect(flapSteps('A', 'A')).toEqual([]))
  it('jumps straight to characters outside the charset', () => expect(flapSteps('A', 'ẞ')).toEqual(['ẞ']))
})

describe('boardText', () => {
  it('uppercases and strips Vietnamese marks', () => expect(boardText('Điểm danh Phenikaa')).toBe('DIEM DANH PHENIKAA'))
  it('pads or trims to the width', () => {
    expect(boardText('ab', 4)).toBe('AB  ')
    expect(boardText('abcdef', 4)).toBe('ABCD')
  })
})
