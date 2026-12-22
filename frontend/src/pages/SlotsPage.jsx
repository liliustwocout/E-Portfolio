import { useMemo, useState } from 'react'
import media from '../content/media.json'
import MediaSlot from '../components/MediaSlot.jsx'
import { resolveMedia } from '../lib/media.js'
import { t } from '../lib/i18n.js'
import { useLang } from '../lib/LangContext.jsx'

const GROUPS = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'G', 'V', 'B']
const STATUS_COLORS = { placeholder: '#ffd8c2', stock: '#c9efb5', generated: '#cfe9ff', final: '#4cb86b' }

export default function SlotsPage() {
  const { lang } = useLang()
  const [filter, setFilter] = useState('all')
  const rows = useMemo(() => media.slots.map((s) => ({ ...s, resolved: resolveMedia(s.id) })), [])
  const visible = rows.filter((r) => filter === 'all' || r.resolved.status === filter)
  const counts = rows.reduce((acc, r) => ({ ...acc, [r.resolved.status]: (acc[r.resolved.status] || 0) + 1 }), {})

  return (
    <main className="slots-page">
      <header>
        <h1 className="font-display">Ô tư liệu · Media slots</h1>
        <p>
          {rows.length} ô. Sửa <code>src</code> trong <code>frontend/src/content/media.json</code> để thay placeholder.
          Checklist: <code>raw-assets/CHECKLIST.md</code>. <a href="#">← Về trang chính</a>
        </p>
        <div role="group" aria-label="Lọc theo trạng thái">
          {['all', 'placeholder', 'stock', 'generated', 'final'].map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f} {f !== 'all' && `(${counts[f] || 0})`}
            </button>
          ))}
        </div>
      </header>
      {GROUPS.map((g) => {
        const items = visible.filter((r) => r.group === g)
        if (!items.length) return null
        return (
          <section key={g}>
            <h2>{g}</h2>
            <table>
              <thead>
                <tr><th>Xem</th><th>Ô</th><th>Cảnh</th><th>Trạng thái</th><th>Cần gì</th><th>Chuẩn</th><th>Thư mục</th></tr>
              </thead>
              <tbody>
                {items.map((r) => (
                  <tr key={r.id}>
                    <td className="slots-page__preview"><MediaSlot id={r.id} compact autoPlay={false} /></td>
                    <td>
                      <code>{r.id}</code>{' '}
                      <button type="button" onClick={() => navigator.clipboard?.writeText(r.id)} aria-label={`Copy ${r.id}`}>⧉</button>
                    </td>
                    <td>{r.scene}</td>
                    <td><span className="slots-page__badge" style={{ background: STATUS_COLORS[r.resolved.status] }}>{r.resolved.status}</span></td>
                    <td>{t(r.need, lang)}{r.fallback && <small> (dự phòng: {r.fallback})</small>}</td>
                    <td><small>{r.spec.split(' · ')[lang === 'vi' ? 0 : 1] || r.spec}</small></td>
                    <td><code>{r.folder ? `raw-assets/${r.folder}` : '—'}</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )
      })}
    </main>
  )
}
