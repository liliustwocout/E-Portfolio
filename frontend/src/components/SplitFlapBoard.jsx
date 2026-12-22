import { useEffect, useRef } from 'react'
import useInView from '../hooks/useInView.js'
import useReducedMotion from '../hooks/useReducedMotion.js'
import { boardText, flapSteps } from '../lib/splitflap.js'

const STEP_MS = 60
const CELL_DELAY = 20
const TURNS = 9 // letters a flap shows on its way

// One clock turns every flap. It writes to the page directly: hundreds of tiny React updates would make the scroll stutter.
function spin(board) {
  const cells = [...board.querySelectorAll('.flap')].map((el) => ({ el, steps: flapSteps(' ', el.dataset.to).slice(-TURNS), start: el.dataset.cell * CELL_DELAY, shown: -1 }))
  const show = (el, ch) => { el.firstChild.data = ch }
  cells.forEach((c) => { if (c.steps.length) show(c.el, ' ') })
  let raf = 0
  const t0 = performance.now()
  const tick = (now) => {
    let busy = false
    for (const c of cells) {
      const last = c.steps.length - 1, k = Math.min(last, Math.floor((now - t0 - c.start) / STEP_MS))
      if (c.shown < last) busy = true
      if (k > c.shown) { c.shown = k; show(c.el, c.steps[k]); c.el.dataset.flip = k < last ? (k + 1) % 2 : 0 }
    }
    if (busy) raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
  return () => { cancelAnimationFrame(raf); cells.forEach((c) => show(c.el, c.el.dataset.to)) }
}

function FlapText({ text, width, offset }) {
  return (
    <span className="flap-text">
      {[...boardText(text, width)].map((c, i) => <span key={`${i}${c}`} className="flap" data-to={c} data-cell={offset + i}>{c}</span>)}
    </span>
  )
}

// Departure board. Each row is a button; it flips into place the first time it is on screen.
export default function SplitFlapBoard({ rows, onSelect, heading }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const seen = useInView(ref, { rootMargin: '0px', once: true })
  useEffect(() => { if (seen && !reduced) return spin(ref.current) }, [seen, reduced])
  return (
    <div ref={ref} className="splitflap">
      {heading && <div className="splitflap__head" aria-hidden="true">{heading.map((h) => <span key={h}>{h}</span>)}</div>}
      <ol className="splitflap__rows">
        {rows.map((r, i) => (
          <li key={r.id || i}>
            <button type="button" className="splitflap__row" onClick={() => onSelect(i)} aria-label={`${r.label || r.title} — ${r.status}`}>
              <FlapText text={r.time} width={8} offset={i * 4} />
              <FlapText text={r.title} width={16} offset={i * 4 + 8} />
              <FlapText text={r.platform} width={2} offset={i * 4 + 24} />
              <span className={`splitflap__status ${r.status === 'ON TIME' ? 'is-on' : ''}`}>{r.status}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}
