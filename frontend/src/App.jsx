import { useEffect, useState } from 'react'
import { LangProvider } from './lib/LangContext.jsx'
import SlotsPage from './pages/SlotsPage.jsx'
import Journey from './scenes/Journey.jsx'

function useHash() {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const on = () => setHash(window.location.hash)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return hash
}

export default function App() {
  const hash = useHash()
  return <LangProvider>{hash === '#slots' ? <SlotsPage /> : <Journey />}</LangProvider>
}
