import MediaSlot from './MediaSlot.jsx'
import { resolveMedia } from '../lib/media.js'
import { t } from '../lib/i18n.js'

const HINT = { en: 'Pick anything on the table to look closer.', vi: 'Bấm vào từng món trên bàn để xem gần hơn.', ja: 'テーブルの上のものを選ぶと、近くで見られます。' }

// The painted exhibition table. Each `box` is left, top, width, height in % of the painting; later ones lie on top.
export default function DisplayTable({ table, lang, onOpen }) {
  return (
    <figure className="dtable">
      <div className="dtable__art">
        <MediaSlot id={table.image} />
        {table.spots.map(({ open, box: [x, y, w, h] }) => (
          <button key={open} type="button" className="dtable__spot" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }}
            aria-label={t(resolveMedia(open).alt, lang)} onClick={() => onOpen(open)} />
        ))}
      </div>
      <figcaption>{t(HINT, lang)}</figcaption>
    </figure>
  )
}
