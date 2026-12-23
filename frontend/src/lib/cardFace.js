import { t } from './i18n.js'
import { resolveMedia } from './media.js'

export const CARD_W = 512
export const CARD_H = 720
const PROOF = { en: 'Proof: coming soon', vi: 'Chứng nhận: đang cập nhật', ja: '証明書：準備中' }

const FACE = '"Be Vietnam Pro", "Zen Maru Gothic", sans-serif'
const JAPANESE = /[\u3040-\u30ff\u3400-\u9fff]/

// Pieces of a text a line may break between. Japanese has no spaces: it breaks between words, and endings
// (particles, punctuation, closing brackets) stay with the word before them.
export function pieces(text) {
  if (!JAPANESE.test(text)) return text.split(/(?<= )/)
  const words = globalThis.Intl?.Segmenter ? Array.from(new Intl.Segmenter('ja', { granularity: 'word' }).segment(text), (s) => s.segment) : [...text]
  return words.reduce((out, w) => {
    const last = out.at(-1)
    const stays = last && (/^[\s、。，．・：！？）」』】〜ー％\u3040-\u309f]/.test(w) || /[（「『【]$/.test(last) || (/[\w₀-₉.-]$/.test(last) && /^[\w₀-₉.-]/.test(w)))
    return stays ? [...out.slice(0, -1), last + w] : [...out, w]
  }, [])
}

function wrap(ctx, text, x, y, maxW, lh) {
  let line = ''
  for (const w of pieces(text)) {
    const test = line + w
    if (ctx.measureText(test.trimEnd()).width > maxW && line) { ctx.fillText(line.trimEnd(), x, y); line = w; y += lh } else line = test
  }
  if (line) ctx.fillText(line.trimEnd(), x, y)
  return y
}

// Japanese glyphs come in small files the page only fetches once it uses them; a canvas has to ask for them itself.
export function loadCardFonts(award, lang) {
  const text = [award.org, award.title, award.summary, PROOF].map((f) => t(f, lang)).join('')
  if (!JAPANESE.test(text) || !document.fonts?.load) return null
  return Promise.all([500, 700].map((w) => document.fonts.load(`${w} 26px "Zen Maru Gothic"`, text))).catch(() => {})
}

// The picture of a certificate, kept once loaded; null for a card that has none (yet).
const proofs = new Map()
export function loadCardProof(award) {
  const m = award.proof && resolveMedia(award.proof)
  if (!m || m.isPlaceholder || proofs.has(award.id)) return null
  const img = new Image()
  img.src = m.src
  return img.decode().then(() => { proofs.set(award.id, img) }).catch(() => {})
}

// Largest heading size (≤ max) at which the longest single word still fits; sets ctx.font.
export function fitFont(ctx, text, maxW, max) {
  const words = pieces(text).map((w) => w.trimEnd())
  for (let size = max; ; size -= 2) {
    ctx.font = `800 ${size}px ${FACE}`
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
    ctx.fillStyle = inkFor(award.cardColor); ctx.font = `700 24px ${FACE}`; ctx.fillText(award.date || '', 40, H - 52)
    const ink = inkFor(award.cardColor)
    ctx.strokeStyle = ink === '#1f2a37' ? 'rgba(31,42,55,.18)' : 'rgba(255,255,255,.25)'; ctx.lineWidth = 6; ctx.strokeRect(14, 14, W - 28, H - 28)
    ctx.fillStyle = ink
    ctx.font = `700 26px ${FACE}`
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
    const proof = proofs.get(award.id)
    if (proof) {
      const top = y + 28, k = Math.min((W - 48) / proof.width, (H - 32 - top) / proof.height), w = proof.width * k, h = proof.height * k
      ctx.drawImage(proof, (W - w) / 2, top, w, h)
      if (top + h < H * 0.72) { // a wide certificate leaves room for the words
        ctx.font = `500 30px ${FACE}`
        wrap(ctx, t(award.summary, lang), 40, top + h + 56, W - 80, 42)
      }
      ctx.restore()
      return
    }
    ctx.font = `500 30px ${FACE}`
    wrap(ctx, t(award.summary, lang), 40, y + 64, W - 80, 42)
    ctx.font = `600 22px ${FACE}`
    ctx.fillText(award.proofUrl && award.proofUrl !== 'TODO' ? 'PROOF ↗' : t(PROOF, lang), 40, H - 52)
  }
  ctx.restore()
}

