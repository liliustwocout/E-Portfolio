import media from '../content/media.json'

const DEFAULT_SLOTS = media.slots

function shape(slot, overrides) {
  return {
    id: slot.id,
    kind: slot.kind,
    status: slot.status,
    src: slot.src,
    small: slot.small,
    poster: slot.poster,
    aspect: slot.aspect,
    alt: slot.alt,
    need: slot.need,
    spec: slot.spec,
    folder: slot.folder,
    count: slot.count,
    zoom: slot.zoom,
    scroll: slot.scroll,
    isPlaceholder: false,
    ...overrides,
  }
}

export function findSlot(id, slots = DEFAULT_SLOTS) {
  return slots.find((s) => s.id === id) || null
}

export function resolveMedia(id, slots = DEFAULT_SLOTS) {
  const slot = findSlot(id, slots)
  if (!slot) {
    return {
      id, kind: 'image', status: 'placeholder', src: null, poster: null, aspect: '16/9',
      alt: { en: id, vi: id },
      need: { en: `Unknown media slot "${id}"`, vi: `Không có ô media "${id}"`, ja: `メディア枠「${id}」が見つかりません` },
      spec: '', folder: null, isPlaceholder: true,
    }
  }
  if (slot.src) return shape(slot)
  const fb = slot.fallback ? findSlot(slot.fallback, slots) : null
  if (fb?.src) {
    return shape(slot, { src: fb.src, small: fb.small, alt: fb.alt, poster: slot.poster || fb.poster, kind: fb.kind, count: fb.count, status: 'stock' })
  }
  return shape(slot, { src: null, isPlaceholder: true })
}
