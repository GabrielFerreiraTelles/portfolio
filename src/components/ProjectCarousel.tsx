import { useLanguage } from '../Language'
import { memo, useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { projects, type Project } from '../data'
import { Icon } from './Icon'
import { ProjectVisual } from './ProjectVisual'
import { TypeText, useMotion } from './Motion'

const modulo = (value: number, length: number) => ((value % length) + length) % length
const MS_PER_PROJECT = 7700

const CarouselFace = memo(function CarouselFace({ index, step, project, onSelect }: { index: number; step: number; project: Project; onSelect: (project: Project, trigger: HTMLButtonElement) => void }) {
  const { t } = useLanguage()
  return <article className="cylinder-card" style={{ '--face-angle': `${index * step}deg`, '--accent': project.accent } as CSSProperties} aria-roledescription="slide" aria-label={t('{number} de 06: {name}', { number: project.number, name: t(project.name) })} aria-hidden={index !== 0}>
    <button className="carousel-project-button" tabIndex={index === 0 ? 0 : -1} aria-label={t('Abrir projeto {name}', { name: t(project.name) })} onClick={event => onSelect(project, event.currentTarget)}>
      <div className="card-visual"><ProjectVisual type={project.visual} /><span className="project-open"><Icon name="arrow" size={20} /></span></div>
      <div className="project-info"><div className="project-meta">{t(project.category)}{project.status && <span className="carousel-project-status">{t(project.status)}</span>}</div><h3>{t(project.name)}</h3><p>{t(project.description)}</p><div className="project-tags">{project.tags.slice(0, 3).map(tag => <span key={tag}>{t(tag)}</span>)}</div></div>
    </button>
  </article>
})

export const ProjectCarousel = memo(function ProjectCarousel({ onSelect, suspended }: { onSelect: (project: Project, trigger: HTMLButtonElement) => void; suspended: boolean }) {
  const { t } = useLanguage()
  const { enabled } = useMotion()
  const viewport = useRef<HTMLDivElement>(null)
  const spin = useRef<HTMLDivElement>(null)
  const rotation = useRef<Animation | null>(null)
  const turn = useRef<Animation | null>(null)
  const savedPhase = useRef(0)
  const offset = useRef({ from: 0, to: 0 })
  const lastFront = useRef(-1)
  const focusAfterTurn = useRef(false)
  const drag = useRef<{ x: number; y: number; offset: number; moved: boolean } | null>(null)
  const clickTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [geometry, setGeometry] = useState({ radius: 1050, count: 18, width: 371 })
  const [active, setActive] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [visible, setVisible] = useState(false)
  const [autoRotate, setAutoRotate] = useState(true)
  const step = 360 / geometry.count
  const rotationPaused = !autoRotate || focused || suspended

  const readOffset = useCallback(() => {
    const progress = turn.current?.effect?.getComputedTiming().progress
    return progress == null ? offset.current.to : offset.current.from + (offset.current.to - offset.current.from) * progress
  }, [])
  const phase = useCallback(() => rotation.current ? Number(rotation.current.currentTime ?? 0) / MS_PER_PROJECT : savedPhase.current, [])

  const publish = useCallback(() => {
    if (!spin.current) return
    const front = modulo(Math.round(phase() + readOffset()), geometry.count)
    if (front === lastFront.current && !focusAfterTurn.current) return
    lastFront.current = front
    setActive(front % projects.length)
    const cards = spin.current.children
    const frontCard = cards[front] as HTMLElement | undefined
    const frontButton = frontCard?.querySelector('button')
    frontCard?.setAttribute('aria-hidden', 'false')
    if (focusAfterTurn.current) {
      focusAfterTurn.current = false
      if (frontCard) frontCard.style.visibility = 'visible'
      if (frontButton) {
        frontButton.tabIndex = 0
        frontButton.focus({ preventScroll: true })
      }
    }
    Array.from(cards).forEach((element, index) => {
      const card = element as HTMLElement
      // Never move keyboard focus just because the automatic rotation advanced.
      const hasFocus = card.contains(document.activeElement)
      const distance = Math.abs(modulo(index - front + geometry.count / 2, geometry.count) - geometry.count / 2)
      card.style.visibility = distance * (360 / geometry.count) <= 90 || hasFocus ? 'visible' : 'hidden'
      card.style.zIndex = String(geometry.count - distance)
      card.dataset.front = String(index === front)
      card.setAttribute('aria-hidden', String(index !== front && !hasFocus))
      const button = card.querySelector('button')
      if (button) button.tabIndex = index === front || hasFocus ? 0 : -1
    })
  }, [geometry.count, phase, readOffset])

  useEffect(() => {
    const element = viewport.current
    if (!element) return
    const resize = new ResizeObserver(([entry]) => {
      const radius = Math.max(entry.contentRect.width < 600 ? 540 : 850, entry.contentRect.width * .9)
      const count = Math.max(12, Math.ceil(2 * Math.PI * radius / 480 / 6) * 6)
      if (element.contains(document.activeElement) && spin.current?.children.length !== count) {
        focusAfterTurn.current = true
      }
      // Adjacent faces share an edge. The extra pixel covers subpixel rounding.
      const width = 2 * radius * Math.tan(Math.PI / count) + 1
      setGeometry(previous => previous.radius === radius && previous.count === count ? previous : { radius, count, width })
    })
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '120px' })
    resize.observe(element); observer.observe(element)
    return () => { resize.disconnect(); observer.disconnect() }
  }, [])

  useEffect(() => {
    if (!spin.current) return
    const animation = spin.current.animate([{ '--carousel-spin': '0deg' }, { '--carousel-spin': '-360deg' }], { duration: geometry.count * MS_PER_PROJECT, iterations: Infinity, easing: 'linear' })
    animation.id = 'portfolio-cylinder-rotation'
    animation.currentTime = savedPhase.current * MS_PER_PROJECT
    rotation.current = animation
    lastFront.current = -1
    return () => { savedPhase.current = Number(animation.currentTime ?? 0) / MS_PER_PROJECT; animation.cancel(); rotation.current = null }
  }, [geometry.count])

  useEffect(() => {
    const current = readOffset()
    turn.current?.cancel(); turn.current = null
    offset.current = { from: current, to: current }
    spin.current?.style.setProperty('--carousel-steer', `${-current * step}deg`)
  }, [step, readOffset])

  useEffect(() => {
    const animation = rotation.current
    if (!animation) return
    if (!enabled) turn.current?.finish()
    const update = () => {
      if (!enabled || !visible || rotationPaused || document.hidden) animation.pause()
      else animation.play()
    }
    update()
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [enabled, visible, rotationPaused, geometry.count])

  useEffect(() => {
    const animation = rotation.current
    if (!animation) return
    const from = animation.playbackRate
    const to = hovered ? .22 : 1
    let frame = 0, start = 0
    const ramp = (time: number) => {
      start ||= time
      const progress = Math.min((time - start) / 650, 1)
      animation.updatePlaybackRate(from + (to - from) * (1 - (1 - progress) ** 3))
      if (progress < 1) frame = requestAnimationFrame(ramp)
    }
    frame = requestAnimationFrame(ramp)
    return () => cancelAnimationFrame(frame)
  }, [hovered, geometry.count])

  useEffect(() => {
    publish()
    if (!visible) return
    const timer = setInterval(publish, 160)
    return () => clearInterval(timer)
  }, [publish, visible])
  useEffect(() => () => { turn.current?.cancel(); clearTimeout(clickTimer.current) }, [])

  const moveTo = (destination: number, focus = false) => {
    const element = spin.current
    if (!element) return
    const from = readOffset()
    turn.current?.cancel()
    const to = destination - phase()
    offset.current = { from, to }
    focusAfterTurn.current = false
    if (!enabled || focus) { element.style.setProperty('--carousel-steer', `${-to * step}deg`); turn.current = null; focusAfterTurn.current = focus; publish(); return }
    const animation = element.animate([{ '--carousel-steer': `${-from * step}deg` }, { '--carousel-steer': `${-to * step}deg` }], { duration: 720, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' })
    animation.id = 'portfolio-cylinder-navigation'
    turn.current = animation
    animation.onfinish = () => { if (turn.current !== animation) return; element.style.setProperty('--carousel-steer', `${-to * step}deg`); offset.current = { from: to, to }; animation.cancel(); turn.current = null; focusAfterTurn.current = focus; publish() }
  }
  const navigate = (direction: number, focus = false) => moveTo(Math.round(phase() + (turn.current ? offset.current.to : readOffset())) + direction, focus)
  const goTo = (index: number) => {
    const current = Math.round(phase() + readOffset())
    let distance = modulo(index - modulo(current, projects.length), projects.length)
    if (distance > projects.length / 2) distance -= projects.length
    moveTo(current + distance)
  }
  const releasePointer = (event: PointerEvent<HTMLDivElement>) => {
    if (drag.current?.moved) {
      event.currentTarget.dataset.dragged = 'true'
      clearTimeout(clickTimer.current)
      clickTimer.current = setTimeout(() => { if (viewport.current) delete viewport.current.dataset.dragged }, 0)
      moveTo(Math.round(phase() + readOffset()), event.currentTarget.contains(document.activeElement))
    }
    drag.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }

  return <div className="project-carousel" role="region" aria-roledescription={t("carrossel")} aria-label={t("Projetos selecionados")} data-rotation={!enabled ? 'motion-disabled' : !visible ? 'offscreen' : rotationPaused ? 'paused' : hovered ? 'slow' : 'playing'}>
    <div className="carousel-viewport" ref={viewport} style={{ '--card-width': `${geometry.width}px`, '--radius': `${geometry.radius}px` } as CSSProperties}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocusCapture={() => { rotation.current?.pause(); setFocused(true) }} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) }}
      onKeyDown={event => { if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); navigate(event.key === 'ArrowRight' ? 1 : -1, true) } }}
      onPointerDown={event => {
        if (event.button !== 0) return
        const current = readOffset()
        turn.current?.cancel(); turn.current = null; offset.current = { from: current, to: current }
        spin.current?.style.setProperty('--carousel-steer', `${-current * step}deg`)
        drag.current = { x: event.clientX, y: event.clientY, offset: current, moved: false }
      }}
      onPointerMove={event => {
        if (!drag.current) return
        const dx = event.clientX - drag.current.x, dy = event.clientY - drag.current.y
        if (!drag.current.moved && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) { drag.current = null; return }
        if (Math.abs(dx) <= 8 && !drag.current.moved) return
        drag.current.moved = true
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.setPointerCapture(event.pointerId)
        const value = drag.current.offset - dx / geometry.width
        offset.current = { from: value, to: value }
        spin.current?.style.setProperty('--carousel-steer', `${-value * step}deg`)
        publish()
      }} onPointerUp={releasePointer} onPointerCancel={releasePointer}
      onClickCapture={event => { if (viewport.current?.dataset.dragged) { event.preventDefault(); event.stopPropagation() } }}>
      <div className="cylinder-ring" ref={spin}>
        {Array.from({ length: geometry.count }, (_, index) => <CarouselFace key={index} index={index} step={step} project={projects[index % projects.length]} onSelect={onSelect} />)}
      </div>
    </div>
    <div className="container carousel-bottom">
      <p className="carousel-hint"><TypeText>{t('Arraste para navegar ou use as setas.')}</TypeText></p>
      <div className="carousel-controls">
        <button className="round-button" type="button" onClick={() => navigate(-1)} aria-label={t('Projeto anterior')}><Icon name="left" size={18} /></button>
        {enabled && <button className="round-button" type="button" onClick={() => setAutoRotate(previous => !previous)} aria-label={t(autoRotate ? 'Pausar rotação dos projetos' : 'Retomar rotação dos projetos')}><Icon name={autoRotate ? 'pause' : 'play'} size={18} /></button>}
        <button className="round-button" type="button" onClick={() => navigate(1)} aria-label={t('Próximo projeto')}><Icon name="right" size={18} /></button>
      </div>
    </div>
    <div className="container project-index" role="group" aria-label={t("Escolher projeto")}>{projects.map((project, index) => <button key={project.id} type="button" onClick={() => goTo(index)} aria-pressed={active === index}>{t(project.name)}<i /></button>)}</div>
    <span className="sr-only" aria-live={rotationPaused || !enabled ? 'polite' : 'off'}>{t('{name}, projeto {number} de 6', { name: t(projects[active].name), number: active + 1 })}</span>
  </div>
})
