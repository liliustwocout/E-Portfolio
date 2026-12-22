import { clamp01, rangeProgress } from './scroll.js'

export const slugOf = (skill) => skill.split(' / ')[0].toLowerCase().replace(/[^a-z0-9]+/g, '-')

// The tunnel clip is a camera rolling forward at a steady speed, so a spot on the wall sits at
// (x, y) / depth from the point where the rails meet. Unit: x = 1 is the wall the lanterns hang on.
const PACE = 0.139 // depth covered per frame, measured from the lanterns
const LAST = 119
const INSIDE = 36 // first frame with only tunnel around the viewer

// Scroll progress → frame: a quick approach, then a slow ride so the walls can be read.
export const APPROACH = 0.16
export const frameAt = (p) => (p < APPROACH ? (p / APPROACH) * INSIDE : INSIDE + rangeProgress(p, APPROACH, 1) * (LAST - INSIDE))
export const tunnelProgress = (frame) => frame / LAST
export const insideAt = (frame) => rangeProgress(frame, INSIDE - 3, INSIDE + 2)

// `read` = depth at which a niche is best seen, `size` = its width, `turn` = how far it faces the rails.
// `trio` / `pair` / `lone` = heights of the niches when three, two or one share a wall (three are a bit smaller). Upright screens only see
// the middle of the tunnel, so there everything sits closer to the rails and is read from further away.
export const WALLS = {
  wide: { x: 0.86, trio: [-0.88, -0.44, 0], pair: [-0.66, -0.06], lone: [-0.36], size: 0.36, turn: 26, read: 3.4, fade: 0.9 },
  tall: { x: 0.4, trio: [-1.44, -0.83, -0.22], pair: [-1.2, -0.34], lone: [-0.78], size: 0.48, turn: 16, read: 6, fade: 1.4 },
}
const BEST = 0.6 // share of a group's stretch at which its niches are best seen
const EDGE = 3 // frames a whole group takes to come out of the dark, or to go

// One group at a time: each gets its own stretch of tunnel, longer when it has more skills.
export function groupSpans(groups) {
  const weight = groups.map((g) => g.items.length + 1.5)
  const unit = (LAST - INSIDE - 1) / weight.reduce((a, b) => a + b, 0)
  let at = INSIDE
  return weight.map((w) => { const from = at; at += w * unit; return { from, to: at } })
}

// Half the group on one wall, the rest opposite; the fuller side swaps with every group.
export function mountSkills(groups, wall) {
  const spans = groupSpans(groups)
  return groups.flatMap((g, group) => {
    const { from, to } = spans[group], near = group % 2 ? 1 : -1, first = Math.ceil(g.items.length / 2)
    return g.items.map((skill, i) => {
      const side = i < first ? near : -near, count = i < first ? first : g.items.length - first
      const heights = [wall.lone, wall.pair, wall.trio][count - 1]
      return { skill, group, side, x: side * wall.x, y: heights[i < first ? i : i - first], scale: first > 2 ? 0.84 : 1, from, to, frame: from + (to - from) * BEST }
    })
  })
}

// Depth of a niche ahead of the viewer, and how clearly it shows: out of the dark, sharp, then past.
export function nicheView(item, frame, wall) {
  const depth = wall.read + (item.frame - frame) * PACE
  const lit = Math.min(rangeProgress(frame, item.from, item.from + EDGE), 1 - rangeProgress(frame, item.to - EDGE, item.to))
  const seen = rangeProgress(wall.read + wall.fade * 2 - depth, 0, wall.fade)
  const passing = clamp01((depth / wall.read - 0.62) / 0.12)
  return { depth, opacity: lit * seen * passing }
}

export function activeGroup(items, frame) {
  return (items.find((it) => frame < it.to) ?? items.at(-1)).group
}

// Shown projects whose stack or write-up names the skill ("A / B" matches either).
export function projectsUsing(skill, projects) {
  const names = skill.split(' / ').map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const re = new RegExp(`(^|[^\\w.])(${names.join('|')})(?![\\w])`, 'i')
  return projects.filter((p) => p.show && re.test(JSON.stringify([p.stack, p.approach, p.role, p.results])))
}
