import { describe, expect, it } from 'vitest'
import { content, validateContent } from './index.js'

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

  it('reports an unknown media slot id', () => {
    const broken = structuredClone(content)
    broken.projects[0].media.video = 'NOPE'
    expect(validateContent(broken).join('\n')).toContain('NOPE')
  })

  it('lists travels in display order', () => {
    expect(content.travels.map((t) => t.id)).toEqual(['ha-giang', 'tam-dao', 'ta-xua'])
  })
})
