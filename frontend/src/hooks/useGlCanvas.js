import { useEffect, useState } from 'react'

export const TRIES = 3

// Browsers switch off the oldest WebGL canvas when a page holds too many, or when the graphics card hiccups.
// A lost canvas never draws again, so hand out a new `key`: React swaps in a fresh canvas and the effects run anew.
export default function useGlCanvas(ref) {
  const [key, setKey] = useState(0)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas || key >= TRIES) return
    let id = 0
    const lost = () => { id = setTimeout(() => setKey((k) => k + 1), 200) }
    canvas.addEventListener('webglcontextlost', lost)
    return () => { clearTimeout(id); canvas.removeEventListener('webglcontextlost', lost) }
  }, [ref, key])
  return key
}
