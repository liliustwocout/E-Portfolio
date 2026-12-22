import { useRef } from 'react'
import useInView from '../hooks/useInView.js'

// Horizontal pipeline; connectors draw themselves once the diagram is on screen.
export default function PipelineDiagram({ steps, label }) {
  const ref = useRef(null)
  const on = useInView(ref, { rootMargin: '0px', once: true })
  const w = 150, gap = 36, h = 54
  const total = steps.length * w + (steps.length - 1) * gap
  return (
    <figure ref={ref} className={`pipeline ${on ? 'is-on' : ''}`}>
      <svg viewBox={`0 0 ${total} ${h + 8}`} role="img" aria-label={label || steps.join(' → ')}>
        {steps.map((s, i) => {
          const x = i * (w + gap)
          return (
            <g key={s} style={{ '--i': i }}>
              <rect x={x} y="4" width={w} height={h} rx="10" className="pipeline__node" />
              <text x={x + w / 2} y={4 + h / 2 + 5} textAnchor="middle" className="pipeline__text">{s}</text>
              {i < steps.length - 1 && <line x1={x + w + 4} y1={4 + h / 2} x2={x + w + gap - 4} y2={4 + h / 2} className="pipeline__edge" />}
            </g>
          )
        })}
      </svg>
    </figure>
  )
}
