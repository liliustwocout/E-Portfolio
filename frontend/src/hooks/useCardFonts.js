import { useEffect, useState } from 'react'
import { loadCardFonts, loadCardProof } from '../lib/cardFace.js'

// Changes once the letters or the certificate of a card have arrived, so whatever painted it can paint it again.
export default function useCardFonts(award, lang) {
  const [ready, setReady] = useState(0)
  useEffect(() => {
    let live = true
    for (const wait of [loadCardFonts(award, lang), loadCardProof(award)]) wait?.then(() => { if (live) setReady((n) => n + 1) })
    return () => { live = false }
  }, [award, lang])
  return ready
}
