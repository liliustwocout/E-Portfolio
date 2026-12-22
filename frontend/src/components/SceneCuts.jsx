import { useEffect, useRef } from 'react'
import { CUT, CUTS, cutClip, cutSpan, ease, trainAt } from '../lib/cuts.js'
import { resolveMedia } from '../lib/media.js'
import { ScrollTrigger, clamp01 } from '../lib/scroll.js'

// Opens each scene over the previous one while the page scrolls (shapes in lib/cuts.js).
// Writes straight to the DOM: this runs on every scroll frame.
export default function SceneCuts({ ids }) {
  const train = useRef(null)
  const src = resolveMedia('L1.train-wide').src

  useEffect(() => {
    const seen = new Map()
    const apply = () => {
      const w = document.documentElement.clientWidth, h = window.innerHeight
      const els = ids.map((id) => document.getElementById(id))
      let rush = null
      const open = els.map((el) => {
        if (!el?.classList.contains('cut')) return 1
        const len = cutSpan(el).in || CUT * h
        return clamp01(-el.getBoundingClientRect().top / len)
      })
      els.forEach((el, i) => {
        const cut = CUTS[ids[i]]
        if (!el || !cut) return
        const y = -el.getBoundingClientRect().top, o = open[i], key = `${o}|${o > 0 && o < 1 ? y : 0}|${w}|${h}`
        if (seen.get(el) === key) return
        seen.set(el, key)
        el.style.clipPath = cutClip(cut, o, y, w, h)
        const prev = els[i - 1], busy = o > 0 && o < 1, [ox, oy] = cut.at || [0.5, 0.5]
        el.style.setProperty('--open', ease(o).toFixed(4))
        el.toggleAttribute('data-shut', o <= 0)
        for (const [node, name, on] of [[el, 'opening', busy], [prev, 'leaving', busy]]) {
          if (on) node.setAttribute(`data-${name}`, cut.shape); else node.removeAttribute(`data-${name}`)
          if (on) { node.style.setProperty('--ox', `${ox * 100}%`); node.style.setProperty('--oy', `${oy * 100}%`) }
        }
        prev.style.setProperty('--leave', busy ? ease(o).toFixed(4) : '0')
        if (cut.shape === 'train' && busy) rush = trainAt(o, w, h)
      })
      const t = train.current
      if (!t) return
      t.style.visibility = rush ? 'visible' : 'hidden'
      if (rush) {
        t.style.width = `${rush.width}px`; t.style.height = `${rush.height}px`
        t.style.transform = `translate3d(${rush.left.toFixed(1)}px, ${(h * 0.97 - rush.height).toFixed(1)}px, 0)`
      }
    }
    apply()
    const st = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: apply, onRefresh: apply })
    window.addEventListener('resize', apply)
    return () => { st.kill(); window.removeEventListener('resize', apply) }
  }, [ids])

  return src ? <div ref={train} className="cut-train" aria-hidden="true"><img src={src} alt="" /></div> : null
}
