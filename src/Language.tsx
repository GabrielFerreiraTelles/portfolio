import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { english } from './translations'

type Language = 'pt' | 'en'
type Translate = (text: string, values?: Record<string, string | number>) => string
type LanguageContextValue = { language: Language; locale: string; setLanguage: (language: Language) => void; t: Translate }
const LanguageContext = createContext<LanguageContextValue | null>(null)
const storageKey = 'portfolio-language'

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    try { return localStorage.getItem(storageKey) === 'en' ? 'en' : 'pt' }
    catch { return 'pt' }
  })
  const locale = language === 'en' ? 'en-US' : 'pt-BR'
  const t = useCallback<Translate>((text, values) => {
    const translation = language === 'en' ? english[text] ?? text : text
    return translation.replace(/\{(\w+)\}/g, (placeholder, key: string) => String(values?.[key] ?? placeholder))
  }, [language])

  useEffect(() => {
    try { localStorage.setItem(storageKey, language) } catch { /* Language switching still works without storage. */ }
    document.documentElement.lang = locale
    document.title = t('Gabriel Telles — Desenvolvedor back-end')
    const metadata: Record<string, string> = {
      'meta[name="description"]': t('Gabriel Ferreira Telles, desenvolvedor full stack e cofundador da Orpheus. Node.js, TypeScript, React, APIs REST e integrações. Engenharia de Software na UNAERP.'),
      'meta[property="og:locale"]': language === 'en' ? 'en_US' : 'pt_BR',
      'meta[property="og:title"]': document.title,
      'meta[property="og:description"]': t('Da primeira requisição à experiência final. Conheça meus projetos, minha stack e vamos construir algo juntos.'),
      'meta[property="og:image:alt"]': t('Gabriel Ferreira Telles — Desenvolvedor back-end. Ideias em código. Problemas resolvidos.'),
    }
    for (const [selector, content] of Object.entries(metadata)) document.querySelector(selector)?.setAttribute('content', content)
  }, [language, locale, t])

  const value = useMemo(() => ({ language, locale, setLanguage, t }), [language, locale, t])
  return <LanguageContext value={value}>{children}</LanguageContext>
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error('useLanguage requires LanguageProvider')
  return context
}

export function LanguageSelector() {
  const { language, setLanguage, t } = useLanguage()
  return <div className="language-selector" role="group" aria-label={t('Idioma')}>
    <button type="button" lang="pt-BR" aria-label="Português" title="Português" aria-pressed={language === 'pt'} onClick={() => setLanguage('pt')}>PT</button>
    <button type="button" lang="en" aria-label="English" title="English" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>EN</button>
  </div>
}
