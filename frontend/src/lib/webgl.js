let works = false

// Only a yes is remembered: a browser can refuse for a moment and allow it again later.
// ?nogl in the address plays a browser without WebGL.
export function hasWebGL({ fresh = false } = {}) {
  if (works && !fresh) return true
  try {
    if (new URLSearchParams(location.search).has('nogl')) return false
    const c = document.createElement('canvas')
    const gl = (window.WebGL2RenderingContext && c.getContext('webgl2')) || c.getContext('webgl')
    works = !!gl
    gl?.getExtension?.('WEBGL_lose_context')?.loseContext() // only a test: give the slot back at once
  } catch {
    works = false
  }
  return works
}
