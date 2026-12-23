import { describe, expect, it } from 'vitest'
import { LANGS } from '../lib/i18n.js'
import { SCENES } from '../scenes/index.js'
import { content, validateContent } from './index.js'
import { PASSENGERS } from './passengers.js'

describe('content', () => {
  it('validates with no errors', () => {
    expect(validateContent(content)).toEqual([])
  })

  it('has the four featured projects in order', () => {
    expect(content.projects.filter((p) => p.featured).map((p) => p.id)).toEqual([
      'smartbilliard', 'estatesmart', 'enose', 'mas-lab',
    ])
  })

  it('every project, award and milestone has an English title', () => {
    for (const item of [...content.projects, ...content.awards, ...content.milestones]) {
      expect(item.title?.en, item.id).toBeTruthy()
    }
  })

  it('says everything in all three languages', () => {
    const gaps = []
    const walk = (o, path) => {
      if (!o || typeof o !== 'object') return
      if ('en' in o) for (const l of LANGS) if (!o[l]) gaps.push(`${path}.${l}`)
      for (const [k, v] of Object.entries(o)) walk(v, `${path}.${k}`)
    }
    walk({ ...content, passengers: PASSENGERS, scenes: SCENES.map(({ id, label }) => ({ id, label })) }, 'content')
    expect(gaps).toEqual([])
  })

  it('reports an unknown media slot id', () => {
    const broken = structuredClone(content)
    broken.projects[0].media.video = 'NOPE'
    expect(validateContent(broken).join('\n')).toContain('NOPE')
  })

  it('opens only things the project page really has from a display table', () => {
    for (const { id, media: m } of content.projects.filter((p) => p.media?.table)) {
      for (const s of m.table.spots) expect([m.video, ...m.images], id).toContain(s.open)
    }
  })

  it('lists travels in display order', () => {
    expect(content.travels.map((t) => t.id)).toEqual(['ha-giang', 'tam-dao', 'ta-xua'])
  })
})
