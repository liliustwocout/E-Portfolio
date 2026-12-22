import { t } from './i18n.js'

export const CARD_W = 512
export const CARD_H = 720

function wrap(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ')
  let line = ''
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y); line = w; y += lh } else line = test
  }
  if (line) ctx.fillText(line, x, y)
  return y
}

// Largest heading size (≤ max) at which the longest single word still fits; sets ctx.font.
export function fitFont(ctx, text, maxW, max) {
  const words = text.split(' ')
  for (let size = max; ; size -= 2) {
    ctx.font = `800 ${size}px "Be Vietnam Pro", sans-serif`
    if (size <= 24 || words.every((w) => ctx.measureText(w).width <= maxW)) return size
  }
}

// Ink colour that stays readable on the card's background.
export function inkFor(hex) {
  const n = parseInt((hex || '#4cb86b').slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.45 ? '#1f2a37' : '#fffdf6'
}

// Paints one side of a lanyard card on a 2D canvas (used as a WebGL texture).
export function drawCardFace(ctx, award, lang, side = 'front') {
  const W = CARD_W, H = CARD_H
  ctx.clearRect(0, 0, W, H)
  ctx.save()
  ctx.beginPath(); ctx.roundRect(0, 0, W, H, 36); ctx.clip()
  if (side === 'front') {
    ctx.fillStyle = award.cardColor || '#4cb86b'; ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = 'rgba(255,255,255,.16)'
    for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(W * 0.85, H * 0.15, 60 + i * 46, 0, Math.PI * 2); ctx.lineWidth = 2; ctx.strokeStyle = inkFor(award.cardColor) === '#1f2a37' ? 'rgba(31,42,55,.08)' : 'rgba(255,255,255,.18)'; ctx.stroke() }
    ctx.fillStyle = '#fff9ee'; ctx.fillRect(W / 2 - 46, 28, 92, 18)
    ctx.fillStyle = inkFor(award.cardColor); ctx.font = '700 24px "Be Vietnam Pro", sans-serif'; ctx.fillText(award.date || '', 40, H - 52)
    const ink = inkFor(award.cardColor)
    ctx.strokeStyle = ink === '#1f2a37' ? 'rgba(31,42,55,.18)' : 'rgba(255,255,255,.25)'; ctx.lineWidth = 6; ctx.strokeRect(14, 14, W - 28, H - 28)
    ctx.fillStyle = ink
    ctx.font = '700 26px "Be Vietnam Pro", sans-serif'
    wrap(ctx, t(award.org, lang).toUpperCase(), 40, 140, W - 80, 34)
    const title = t(award.title, lang)
    wrap(ctx, title, 40, 330, W - 80, fitFont(ctx, title, W - 80, 64) + 8)
  } else {
    const g = ctx.createLinearGradient(0, 0, W, H)
    ;['#8fd3ff', '#c9efb5', '#fff3a8', '#ffc7a8', '#e0b8ff', '#8fd3ff'].forEach((c, i, a) => g.addColorStop(i / (a.length - 1), c))
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = 'rgba(31,42,55,.88)'
    const title = t(award.title, lang)
    const y = wrap(ctx, title, 40, 96, W - 80, fitFont(ctx, title, W - 80, 40) + 6)
    ctx.font = '500 30px "Be Vietnam Pro", sans-serif'
    wrap(ctx, t(award.summary, lang), 40, y + 64, W - 80, 42)
    ctx.font = '600 22px "Be Vietnam Pro", sans-serif'
    ctx.fillText(award.proofUrl && award.proofUrl !== 'TODO' ? 'PROOF ↗' : (lang === 'vi' ? 'Chứng nhận: đang cập nhật' : 'Proof: coming soon'), 40, H - 52)
  }
  ctx.restore()
}

