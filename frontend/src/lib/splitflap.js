export const SPLITFLAP_CHARSET = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:-·'

// Characters a flap shows on its way from `from` to `to` (excluding from, including to).
export function flapSteps(from, to, charset = SPLITFLAP_CHARSET) {
  if (from === to) return []
  const a = charset.indexOf(from)
  const b = charset.indexOf(to)
  if (a < 0 || b < 0) return [to]
  const out = []
  for (let i = (a + 1) % charset.length; ; i = (i + 1) % charset.length) {
    out.push(charset[i])
    if (i === b) return out
  }
}

// Board-safe text: no diacritics (Đ → D), uppercase, optional fixed width.
export function boardText(s, width) {
  const plain = String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toUpperCase()
  return width ? plain.slice(0, width).padEnd(width, ' ') : plain
}
