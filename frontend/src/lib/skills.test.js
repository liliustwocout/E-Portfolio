import { describe, expect, it } from 'vitest'
import { content } from '../content/index.js'
import { resolveMedia } from './media.js'
import { WALLS, activeGroup, frameAt, mountSkills, nicheView, projectsUsing, slugOf } from './skills.js'

const groups = content.skills.groups

describe('skill props', () => {
  it('every skill has a painted prop and its own niche', () => {
    const items = mountSkills(groups, WALLS.wide)
    expect(items.map((i) => i.skill)).toEqual(groups.flatMap((g) => g.items))
    for (const { skill } of items) expect(resolveMedia(`G12.${slugOf(skill)}`).isPlaceholder, skill).toBe(false)
  })
  it.each(['wide', 'tall'])('shows nothing until the viewer is in the tunnel (%s)', (k) => {
    const items = mountSkills(groups, WALLS[k])
    for (const f of [0, 15, 30, 33]) for (const it of items) expect(nicheView(it, f, WALLS[k]).opacity).toBe(0)
  })
  it.each(['wide', 'tall'])('every skill gets a stretch where it is perfectly clear (%s)', (k) => {
    const wall = WALLS[k]
    for (const it of mountSkills(groups, wall)) {
      const clear = Array.from({ length: 800 }, (_, i) => 36 + i * 0.105).filter((f) => nicheView(it, f, wall).opacity > 0.95)
      expect(clear.at(-1) - clear[0], it.skill).toBeGreaterThan(4)
    }
  })
  it.each(['wide', 'tall'])('never shows two groups at once (%s)', (k) => {
    const wall = WALLS[k], items = mountSkills(groups, wall)
    for (let f = 0; f <= 119; f += 0.25) {
      const on = new Set(items.filter((it) => nicheView(it, f, wall).opacity > 0).map((it) => it.group))
      expect(on.size).toBeLessThanOrEqual(1)
      if (on.size) expect([...on][0]).toBe(activeGroup(items, f))
    }
  })
  it.each(['wide', 'tall'])('niches never cover each other (%s)', (k) => {
    const wall = WALLS[k], items = mountSkills(groups, wall)
    // Screen box of a niche with its name plate, in units of the drawn picture.
    const box = (it, f) => {
      const { depth, opacity } = nicheView(it, f, wall), w = (wall.size * it.scale) / depth
      return { on: opacity > 0.3, x: it.x / depth, y: it.y / depth, w, h: w * 1.4 }
    }
    for (let f = 36; f <= 119; f += 0.5) {
      const on = items.map((it) => box(it, f)).filter((b) => b.on)
      on.forEach((a, i) => on.slice(i + 1).forEach((b) => {
        const apart = Math.abs(a.x - b.x) >= (a.w + b.w) / 2 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2
        expect(apart, `frame ${f}`).toBe(true)
      }))
    }
  })
  it.each(['wide', 'tall'])('lines the niches up in rows, left wall first (%s)', (k) => {
    const items = mountSkills(groups, WALLS[k])
    groups.forEach((g, n) => {
      const mine = items.filter((it) => it.group === n)
      mine.forEach((it, i) => {
        expect(it.side, it.skill).toBe(i % 2 ? 1 : -1)
        if (i % 2) expect(it.y, it.skill).toBe(mine[i - 1].y)
        else if (i) expect(it.y, it.skill).toBeGreaterThan(mine[i - 1].y)
      })
    })
  })
  it('runs from the first frame to the last and through every group', () => {
    expect([frameAt(0), frameAt(1)]).toEqual([0, 119])
    const items = mountSkills(groups, WALLS.wide)
    expect(activeGroup(items, 0)).toBe(0)
    expect(activeGroup(items, 119)).toBe(groups.length - 1)
  })
  it('links skills to the shown projects that use them', () => {
    const ids = (s) => projectsUsing(s, content.projects).map((p) => p.id)
    expect(ids('YOLO')).toEqual(['smartbilliard'])
    expect(ids('RS-485 / Modbus')).toEqual(['enose'])
    expect(ids('Django')).toEqual(['devshare-lite'])
    expect(ids('PyTorch')).toEqual([])
  })
})
