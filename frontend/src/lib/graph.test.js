import { describe, expect, it } from 'vitest'
import { barabasiAlbert, bfsHops, mulberry32 } from './graph.js'

describe('barabasiAlbert', () => {
  const g = barabasiAlbert(120, 2, 7)
  it('has n nodes and m edges per added node', () => {
    expect(g.n).toBe(120)
    expect(g.edges.length).toBe(1 + (120 - 2) * 2)
  })
  it('is the same for the same seed', () => expect(barabasiAlbert(120, 2, 7).edges).toEqual(g.edges))
  it('has no self loops or duplicate edges', () => {
    const keys = g.edges.map(([a, b]) => `${Math.min(a, b)}-${Math.max(a, b)}`)
    expect(new Set(keys).size).toBe(keys.length)
    expect(g.edges.every(([a, b]) => a !== b)).toBe(true)
  })
})

describe('bfsHops', () => {
  it('counts hops from the source', () => {
    expect(bfsHops(4, [[0, 1], [1, 2], [2, 3]], 0)).toEqual([0, 1, 2, 3])
  })
  it('reaches every node of a BA graph', () => {
    const g = barabasiAlbert(60, 2, 1)
    expect(bfsHops(g.n, g.edges, 0).every((h) => h >= 0)).toBe(true)
  })
})

it('mulberry32 is deterministic in [0,1)', () => {
  const a = mulberry32(3), b = mulberry32(3)
  const xs = [a(), a(), a()]
  expect(xs).toEqual([b(), b(), b()])
  expect(xs.every((x) => x >= 0 && x < 1)).toBe(true)
})
