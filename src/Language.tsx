import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { useMotion } from './components/Motion'
import { english } from './translations'

type Language = 'pt' | 'en'
type Translate = (text: string, values?: Record<string, string | number>) => string
type LanguageContextValue = { language: Language; locale: string; setLanguage: (language: Language) => void; t: Translate }
const LanguageContext = createContext<LanguageContextValue | null>(null)
const storageKey = 'portfolio-language'

function readingAnchor() {
  if (window.scrollY === 0) return
  const readingLine = (document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0) + 24
  const section = Array.from(document.querySelectorAll('main > section[id]')).find(element => {
    const { top, bottom } = element.getBoundingClientRect()
    return top <= readingLine && bottom > readingLine
  })
  if (!section) return

  let anchor = section
  let top = section.getBoundingClientRect().top
  for (const element of section.querySelectorAll('h2, h3, p, summary')) {
    if (element.closest('[aria-hidden="true"]')) continue
    const rect = element.getBoundingClientRect()
    if (rect.height && rect.bottom > readingLine && rect.top < window.innerHeight
      && (anchor === section || Math.abs(rect.top - readingLine) < Math.abs(top - readingLine))) {
      anchor = element
      top = rect.top
    }
  }
  return { anchor, top }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const { enabled } = useMotion()
  const [language, setCurrentLanguage] = useState<Language>(() => {
    try { return localStorage.getItem(storageKey) === 'en' ? 'en' : 'pt' }
    catch { return 'pt' }
  })
  const requestedLanguage = useRef(language)
  const activeTransition = useRef<ViewTransition | null>(null)
  const fallbackFade = useRef<Animation | null>(null)
  const setLanguage = useCallback((next: Language) => {
    if (requestedLanguage.current === next) return
    requestedLanguage.current = next
    activeTransition.current?.skipTransition()
    activeTransition.current = null
    fallbackFade.current?.cancel()
    const root = document.documentElement
    delete root.dataset.languageTransition
    if (next === language) return

    const commit = () => {
      const position = readingAnchor()
      flushSync(() => setCurrentLanguage(next))
      if (position?.anchor.isConnected) {
        const shift = position.anchor.getBoundingClientRect().top - position.top
        if (Math.abs(shift) > 1) window.scrollBy({ top: shift, behavior: 'instant' })
      }
    }
    const softenChange = () => {
      fallbackFade.current = document.querySelector('main')?.animate(
        [{ opacity: .94 }, { opacity: 1 }], { duration: 150, easing: 'ease-out' },
      ) ?? null
    }
    if (!enabled || window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) {
      commit()
      return
    }
    if (typeof document.startViewTransition !== 'function') {
      commit()
      softenChange()
      return
    }

    root.dataset.languageTransition = ''
    let committed = false
    const commitOnce = () => {
      if (committed || activeTransition.current !== transition) return
      committed = true
      commit()
    }
    const transition = document.startViewTransition(commitOnce)
    activeTransition.current = transition
    // Slow snapshots should not make the language controls feel unresponsive.
    const timeout = window.setTimeout(() => {
      if (activeTransition.current !== transition) return
      transition.skipTransition()
      commitOnce()
      softenChange()
    }, 240)
    const clearDeadline = () => window.clearTimeout(timeout)
    void transition.ready.then(clearDeadline, clearDeadline)
    const finish = () => {
      clearDeadline()
      if (activeTransition.current !== transition) return
      activeTransition.current = null
      delete root.dataset.languageTransition
    }
    void transition.finished.then(finish, finish)
  }, [enabled, language])

  useEffect(() => {
    if (enabled) return
    activeTransition.current?.skipTransition()
    fallbackFade.current?.cancel()
  }, [enabled])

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

  const value = useMemo(() => ({ language, locale, setLanguage, t }), [language, locale, setLanguage, t])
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
