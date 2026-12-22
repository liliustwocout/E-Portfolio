import { useEffect, useState } from 'react'

const PHONE = '(max-width: 767px)'

// True on phone-width screens (or whatever the query says); follows resizes.
export default function useNarrow(query = PHONE) {
  const [narrow, setNarrow] = useState(() => window.matchMedia?.(query).matches ?? false)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setNarrow(mq.matches)
    mq.addEventListener?.('change', on)
    return () => mq.removeEventListener?.('change', on)
  }, [query])
  return narrow
}
