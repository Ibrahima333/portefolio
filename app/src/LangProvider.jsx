import { useCallback, useEffect, useMemo, useState } from 'react'
import { LangContext } from './i18n'

const isLocalized = (v) => v && typeof v === 'object' && !Array.isArray(v) && ('en' in v || 'fr' in v)

function initialLang() {
  try {
    const saved = localStorage.getItem('lang')
    if (saved === 'en' || saved === 'fr') return saved
  } catch { /* storage unavailable */ }
  return navigator.language?.toLowerCase().startsWith('fr') ? 'fr' : 'en'
}

export default function LangProvider({ children }) {
  const [lang, setLang] = useState(initialLang)

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = 'Sory'
    try { localStorage.setItem('lang', lang) } catch { /* ignore */ }
  }, [lang])

  const t = useCallback((v) => (isLocalized(v) ? v[lang] ?? v.en : v), [lang])
  const value = useMemo(() => ({ lang, setLang, t }), [lang, t])
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}
