import { resolveMedia } from './media.js'

export function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = resolve
    img.onerror = reject
    img.src = url
  })
}

// Loads every url; failures still count as done so the loader never hangs.
export async function preloadAll(urls, onProgress, load = loadImage) {
  if (!urls.length) { onProgress(1); return }
  let done = 0
  await Promise.allSettled(urls.map((u) => Promise.resolve().then(() => load(u)).finally(() => onProgress(++done / urls.length))))
}

// Real files (image src or video poster) behind a list of slot ids; placeholders are skipped.
export function slotUrls(ids) {
  const urls = []
  for (const id of ids) {
    const m = resolveMedia(id)
    if (m.isPlaceholder) continue
    if (m.kind === 'image') urls.push(m.src)
    else if (m.poster) {
      const p = resolveMedia(m.poster)
      if (!p.isPlaceholder) urls.push(p.src)
    }
  }
  return urls
}

const isVariant = (id) => /^[A-Z]+\d+v\./.test(id)
const variantOf = (id) => id.replace(/^([A-Z]+\d+)\./, '$1v.')

function urlOf(id, slots) {
  const m = resolveMedia(id, slots)
  if (m.isPlaceholder) return null
  if (m.kind === 'image') return m.src
  if (m.poster) { const p = resolveMedia(m.poster, slots); return p.isPlaceholder ? null : p.src }
  return null
}

// Files worth fetching before a scene scrolls in. Mobile takes the vertical (…v.) variant when it
// exists and the 1280 export instead of 1920.
export function assetsForScene(sceneId, slots, { mobile = false } = {}) {
  const scene = sceneId.toUpperCase()
  const urls = []
  for (const s of slots) {
    if (s.scene !== scene || isVariant(s.id)) continue
    let url = mobile ? urlOf(variantOf(s.id), slots) || urlOf(s.id, slots) : urlOf(s.id, slots)
    if (!url) continue
    if (mobile) url = url.replace(/-1920\.(webp|avif|jpg)$/, '-1280.$1')
    urls.push(url)
  }
  return urls
}
