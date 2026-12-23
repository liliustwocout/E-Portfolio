export const LANGS = ['en', 'vi', 'ja']

export function t(field, lang) {
  if (field == null) return ''
  if (typeof field === 'string') return field
  return field[lang] || field.en || ''
}
