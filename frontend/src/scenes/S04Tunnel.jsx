import { memo, useMemo, useRef } from 'react'
import MediaSlot from '../components/MediaSlot.jsx'
import useSceneProgress from '../hooks/useSceneProgress.js'
import useReducedMotion from '../hooks/useReducedMotion.js'
import useNarrow from '../hooks/useNarrow.js'
import { content } from '../content/index.js'
import { resolveMedia } from '../lib/media.js'
import { rangeProgress } from '../lib/scroll.js'
import { WALLS, activeGroup, frameAt, insideAt, mountSkills, nicheView, projectsUsing, slugOf, tunnelProgress } from '../lib/skills.js'
import { t } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'

const RINGS = 14

// Stand-in for the V3 footage: rings of tunnel lights rushing toward the viewer.
function CssTunnel({ p }) {
  return (
    <div className="css-tunnel" aria-hidden="true">
      {Array.from({ length: RINGS }, (_, i) => {
        const z = ((i / RINGS + p * 6) % 1)
        const s = 0.08 + z ** 2.2 * 2.6
        return <span key={i} style={{ transform: `translate(-50%,-50%) scale(${s.toFixed(3)})`, opacity: Math.min(1, z * 2.2) * (1 - Math.max(0, z - 0.85) * 6) }} />
      })}
      <i className="css-tunnel__rail css-tunnel__rail--l" /><i className="css-tunnel__rail css-tunnel__rail--r" />
    </div>
  )
}

const C = {
  badge: { en: 'Tunnel · Skills', vi: 'Đoạn hầm · Kỹ năng', ja: 'トンネル · スキル' },
  label: { en: 'Skill luggage', vi: 'Hành lý kỹ năng', ja: 'スキルの荷物' },
}

// Short project names under a prop: "SmartBilliard +1".
function usedIn(skill, lang) {
  const list = projectsUsing(skill, content.projects)
  if (!list.length) return null
  return t(list[0].title, lang).split(' · ')[0] + (list.length > 1 ? ` +${list.length - 1}` : '')
}

// A lit brick niche in the tunnel wall with the painted prop standing in it.
const Niche = memo(function Niche({ skill, lang }) {
  const used = usedIn(skill, lang)
  return (
    <>
      <div className="niche__wall" />
      <div className="niche__art"><MediaSlot id={`G12.${slugOf(skill)}`} fit="contain" /></div>
      <p className="niche__plate"><b>{skill}</b>{used && <small>{used}</small>}</p>
    </>
  )
})

// The niches, placed in the same perspective as the painted tunnel so they ride along with its bricks.
function SkillWalls({ items, wall, frame, lang }) {
  const n = (v) => v.toFixed(4)
  return (
    <div className="walls" style={{ '--read': wall.read, '--size': wall.size }} aria-hidden="true">
      {items.map((it, i) => {
        const { depth, opacity } = nicheView(it, frame, wall)
        if (opacity <= 0) return null
        return (
          <div key={it.skill} className="niche" style={{
            '--o': n(opacity),
            zIndex: items.length - i,
            transform: `translate(-50%, -50%) translate3d(calc(var(--u) * ${n(it.x)}), calc(var(--u) * ${n(it.y)}), calc(var(--lens) - var(--u) * ${n(depth)})) rotateY(${-it.side * wall.turn}deg) scale(${(it.scale * (0.8 + 0.2 * opacity)).toFixed(3)})`,
          }}>
            <Niche skill={it.skill} lang={lang} />
          </div>
        )
      })}
    </div>
  )
}

export default function S04Tunnel() {
  const wrap = useRef(null)
  const { lang } = useLang()
  const reduced = useReducedMotion()
  const wall = WALLS[useNarrow('(max-width: 767px), (orientation: portrait)') ? 'tall' : 'wide']
  const p = useSceneProgress(wrap)
  const groups = content.skills.groups
  const seq = resolveMedia('V3.tunnel')
  const enter = rangeProgress(p, 0, 0.08)
  const items = useMemo(() => mountSkills(groups, wall), [groups, wall])
  const frame = frameAt(p)
  const inside = insideAt(frame)
  const active = activeGroup(items, frame)

  if (reduced) {
    return (
      <div className="s04 s04--still">
        <h2 className="title-display">{t(C.label, lang)}</h2>
        {groups.map((g) => (
          <section key={g.id} className="s04__row">
            <h3 className="title-display">{t(g.label, lang)}</h3>
            <p>{t(g.does, lang)}</p>
            <div className="s04__props">{g.items.map((it) => <div key={it} className="niche"><Niche skill={it} lang={lang} /></div>)}</div>
          </section>
        ))}
      </div>
    )
  }

  return (
    <div ref={wrap} className="s04">
      <div className="s04__stage stage">
        <div className="s04__footage">
          {seq.isPlaceholder ? <CssTunnel p={p} /> : <MediaSlot id="V3.tunnel" progress={tunnelProgress(frame)} />}
        </div>
        <div className="s04__mouth" style={{ opacity: 1 - enter }}>
          <MediaSlot id="G4.tunnel-mouth" compact />
        </div>
        <div className="s04__glow" aria-hidden="true" />

        <SkillWalls items={items} wall={wall} frame={frame} lang={lang} />

        <p className="s04__badge" aria-hidden="true">
          <span className="s04__lamp" />
          {t(C.badge, lang)}
          {inside > 0 && <b>{active + 1}/{groups.length}</b>}
        </p>

        <div className="s04__card" style={{ opacity: inside }}>
          <div key={active} className="s04__copy">
            <h3 className="s04__group title-display">{t(groups[active].label, lang)}</h3>
            <p className="s04__does">{t(groups[active].does, lang)}</p>
          </div>
          <ul key={`k${active}`} className="s04__chips" aria-hidden="true">
            {groups[active].items.map((it, i) => <li key={it} style={{ '--i': i }}>{it}</li>)}
          </ul>
          <ol className="s04__stops" aria-hidden="true">
            {groups.map((g, i) => <li key={g.id} className={i < active ? 'is-past' : i === active ? 'is-here' : ''} />)}
          </ol>
        </div>
        <ul className="sr-only">
          {groups.map((g) => <li key={g.id}>{t(g.label, lang)}: {g.items.join(', ')}</li>)}
        </ul>
      </div>
    </div>
  )
}
