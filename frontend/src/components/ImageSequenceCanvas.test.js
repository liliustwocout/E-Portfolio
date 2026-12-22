import { describe, expect, it } from 'vitest'
import { nearestLoaded } from '../lib/sequence.js'

describe('nearestLoaded', () => {
  it('prefers the closest earlier loaded frame', () => expect(nearestLoaded([true, false, false, true], 2)).toBe(0))
  it('uses a later frame when nothing earlier is loaded', () => expect(nearestLoaded([false, false, true], 0)).toBe(2))
  it('returns -1 when nothing is loaded', () => expect(nearestLoaded([false, false], 1)).toBe(-1))
  it('returns the frame itself when loaded', () => expect(nearestLoaded([false, true, true], 1)).toBe(1))
})
