import profile from './profile.json'
import projects from './projects.json'
import awards from './awards.json'
import milestones from './milestones.json'
import travels from './travels.json'
import skills from './skills.json'
import media from './media.json'

export const content = { profile, projects, awards, milestones, travels, skills, media }

function slotRefs(c) {
  const refs = [
    ['profile.cv', c.profile.cv],
    ['profile.portrait', c.profile.portrait],
  ]
  for (const p of c.projects) {
    const m = p.media || {}
    refs.push([`project ${p.id}.video`, m.video], [`project ${p.id}.poster`, m.poster], [`project ${p.id}.model`, m.model], [`project ${p.id}.screen`, m.screen])
    if (m.table) refs.push([`project ${p.id}.table`, m.table.image], ...m.table.spots.map((s) => [`project ${p.id}.table`, s.open]))
    for (const img of m.images || []) refs.push([`project ${p.id}.images`, img])
  }
  for (const a of c.awards) refs.push([`award ${a.id}.image`, a.image], [`award ${a.id}.proof`, a.proof])
  for (const m of c.milestones) refs.push([`milestone ${m.id}.image`, m.image])
  for (const t of c.travels) {
    refs.push([`travel ${t.id}.clip`, t.clip], [`travel ${t.id}.poster`, t.poster], [`travel ${t.id}.stamp`, t.stamp])
    for (const p of t.photos || []) refs.push([`travel ${t.id}.photos`, p.id])
  }
  return refs.filter(([, id]) => id != null)
}

function duplicates(ids) {
  const seen = new Set()
  const dup = new Set()
  for (const id of ids) (seen.has(id) ? dup : seen).add(id)
  return [...dup]
}

export function validateContent(c) {
  const errors = []
  const slotIds = new Set((c.media?.slots || []).map((s) => s.id))
  for (const [where, id] of slotRefs(c)) {
    if (!slotIds.has(id)) errors.push(`${where}: unknown media slot "${id}"`)
  }
  for (const [name, list] of [['projects', c.projects], ['awards', c.awards], ['milestones', c.milestones], ['travels', c.travels]]) {
    for (const id of duplicates(list.map((x) => x.id))) errors.push(`${name}: duplicate id "${id}"`)
  }
  for (const item of [...c.projects, ...c.awards, ...c.milestones]) {
    if (!item.title?.en) errors.push(`${item.id}: missing title.en`)
  }
  for (const tr of c.travels) if (!tr.place?.en) errors.push(`${tr.id}: missing place.en`)
  for (const id of duplicates((c.media?.slots || []).map((s) => s.id))) errors.push(`media: duplicate slot "${id}"`)
  return errors
}
