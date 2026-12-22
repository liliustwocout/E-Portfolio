import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { LANGS } from './i18n.js'

const LangContext = createContext({ lang: 'en', setLang: () => {} })

function initialLang() {
  if (typeof window === 'undefined') return 'en'
  const q = new URLSearchParams(window.location.search).get('lang')
  if (LANGS.includes(q)) return q
  const stored = window.localStorage?.getItem('lang')
  return LANGS.includes(stored) ? stored : 'en'
}

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(initialLang)
  const setLang = useCallback((next) => {
    if (!LANGS.includes(next)) return
    setLangState(next)
    window.localStorage?.setItem('lang', next)
  }, [])
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  const value = useMemo(() => ({ lang, setLang }), [lang, setLang])
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLang() {
  return useContext(LangContext)
}
