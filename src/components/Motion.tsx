import { Children, createContext, isValidElement, memo, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'

const MotionContext = createContext({ enabled: true, toggle: () => {} })

export function MotionProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(() => {
    try { return localStorage.getItem('portfolio-motion') !== 'off' && !matchMedia('(prefers-reduced-motion: reduce)').matches }
    catch { return false }
  })
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => { if (preference.matches) setEnabled(false) }
    preference.addEventListener('change', change)
    return () => preference.removeEventListener('change', change)
  }, [])
  useEffect(() => { document.documentElement.dataset.motion = enabled ? 'on' : 'off' }, [enabled])
  const toggle = useCallback(() => setEnabled(previous => {
    try { localStorage.setItem('portfolio-motion', previous ? 'off' : 'on') } catch { /* Storage can be disabled. */ }
    return !previous
  }), [])
  const value = useMemo(() => ({ enabled, toggle }), [enabled, toggle])
  return <MotionContext value={value}>{children}</MotionContext>
}

export const useMotion = () => useContext(MotionContext)

// One observer for the entire page. Reveal once, then release the target.
const targets = new Map<Element, () => void>()
let sharedObserver: IntersectionObserver | undefined
function observeOnce(element: Element, reveal: () => void) {
  sharedObserver ??= new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      const callback = targets.get(entry.target)
      targets.delete(entry.target)
      sharedObserver?.unobserve(entry.target)
      callback?.()
    }
  }, { threshold: 0.03, rootMargin: '0px 0px -10px 0px' })
  targets.set(element, reveal)
  sharedObserver.observe(element)
  return () => { targets.delete(element); sharedObserver?.unobserve(element) }
}

function plainText(children: ReactNode): string {
  return Children.toArray(children).map(child => {
    if (typeof child === 'string' || typeof child === 'number') return String(child)
    if (isValidElement<{ children?: ReactNode }>(child)) return child.type === 'br' ? ' ' : plainText(child.props.children)
    return ''
  }).join('')
}

/** Letter-like steps inside words, without a DOM node or an observer per letter. */
export const TypeText = memo(function TypeText({ children, className = '' }: { children: ReactNode; className?: string }) {
  const { enabled } = useMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useRef(false)
  const text = plainText(children)
  const duration = Math.min(660, text.length * 15)
  const interval = duration / Math.max(text.replace(/\s/g, '').length, 1)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    node.classList.remove('typing-pending', 'typing-visible')
    if (!enabled || seen.current) return
    let timer: ReturnType<typeof setTimeout> | undefined
    node.classList.add('typing-pending')
    const unsubscribe = observeOnce(node, () => {
      seen.current = true
      node.classList.replace('typing-pending', 'typing-visible')
      // Remove animation effects after completion, rather than retaining layers.
      timer = setTimeout(() => node.classList.remove('typing-visible'), duration + 80)
    })
    return () => { unsubscribe(); clearTimeout(timer); node.classList.remove('typing-pending', 'typing-visible') }
  }, [enabled, text, duration])

  let index = 0
  function words(nodes: ReactNode): ReactNode {
    return Children.map(nodes, node => {
      if (typeof node === 'string' || typeof node === 'number') return String(node).split(/(\s+)/).map((word, key) => {
        if (/^\s+$/.test(word)) return word
        const length = Array.from(word).length
        const delay = index * interval
        index += length
        return <span className="type-word" key={key} style={{ '--word-delay': `${delay}ms`, '--word-duration': `${Math.max(length * interval, 1)}ms`, '--letters': Math.max(length, 1) } as CSSProperties}>{word}</span>
      })
      if (isValidElement<{ children?: ReactNode; className?: string }>(node)) return node.type === 'br' ? <br /> : <span className={node.props.className}>{words(node.props.children)}</span>
      return node
    })
  }
  return <span ref={ref} className={`type-text ${className}`}><span className="sr-only">{text}</span><span aria-hidden="true">{words(children)}</span></span>
})

export const Reveal = memo(function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useRef(false)
  const { enabled } = useMotion()
  useEffect(() => {
    const node = ref.current
    if (!node) return
    node.classList.remove('reveal-pending')
    if (!enabled || seen.current) return
    node.classList.add('reveal-pending')
    return observeOnce(node, () => { seen.current = true; node.classList.remove('reveal-pending') })
  }, [enabled])
  return <div ref={ref} className={`reveal ${className}`}>{children}</div>
})
