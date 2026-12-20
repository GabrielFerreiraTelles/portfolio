import { LanguageProvider, LanguageSelector, useLanguage } from './Language'
import { useCallback, useEffect, useRef, useState } from 'react'
import { profile, type Project } from './data'
import { Icon } from './components/Icon'
import { ProjectVisual } from './components/ProjectVisual'
import { Projects } from './components/Projects'
import { GitHubActivity } from './components/GitHubActivity'
import { CareerJourney, ProfessionalProfile } from './components/Career'
import { Contact } from './components/Contact'
import { Stack } from './components/Stack'
import { RecruiterSnapshot } from './components/RecruiterSnapshot'
import { ProjectEngineering } from './components/ProjectEngineering'
import { MotionProvider, TypeText, useMotion } from './components/Motion'

const navigation = [
  { id: 'projetos', label: 'Projetos' },
  { id: 'perfil', label: 'Perfil' },
  { id: 'stack', label: 'Stack' },
  { id: 'trajetoria', label: 'Trajetória' },
  { id: 'atividade', label: 'GitHub' },
]

function Portfolio() {
  const { language, t } = useLanguage()
  const resumeUrl = language === 'en' ? profile.resumeEnglish : profile.resume
  const resumeFilename = language === 'en' ? 'Gabriel_Ferreira_Telles_Resume.pdf' : 'Gabriel_Ferreira_Telles_Curriculo.pdf'
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('inicio')
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [photoError, setPhotoError] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const projectTriggerRef = useRef<HTMLButtonElement | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const headerActionsRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const { enabled, toggle } = useMotion()
  const openProject = useCallback((project: Project, trigger: HTMLButtonElement) => {
    projectTriggerRef.current = trigger
    setSelectedProject(project)
  }, [])

  useEffect(() => {
    const main = document.querySelector('main')!
    const sections = Array.from(main.querySelectorAll(':scope > section[id]')).reverse()
    let frame = 0
    const update = () => {
      frame = 0
      const current = sections.find(section => section.getBoundingClientRect().top <= window.innerHeight * .3)
      setActiveSection(current?.id === 'sobre' ? 'perfil' : current?.id ?? 'inicio')
      const height = document.documentElement.scrollHeight - window.innerHeight
      const progress = height > 0 ? Math.max(0, Math.min(1, window.scrollY / height)) : 0
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    const observer = new ResizeObserver(schedule)
    observer.observe(main)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    schedule()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    if (selectedProject) dialogRef.current?.showModal()
    else {
      dialogRef.current?.close()
      projectTriggerRef.current?.focus({ preventScroll: true })
      projectTriggerRef.current = null
    }
  }, [selectedProject])

  useEffect(() => {
    if (!menuOpen) return
    menuRef.current?.querySelector<HTMLAnchorElement>('a')?.focus()
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setMenuOpen(false); toggleRef.current?.focus() }
      if (event.key === 'Tab') {
        const links = [
          ...Array.from(headerActionsRef.current?.querySelectorAll<HTMLElement>('a, button') ?? []),
          ...Array.from(menuRef.current?.querySelectorAll<HTMLElement>('a, button') ?? []),
        ].filter(element => element.getClientRects().length > 0)
        const first = links[0]
        const last = links[links.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
      }
    }
    const resize = () => { if (window.innerWidth > 1200) setMenuOpen(false) }
    window.addEventListener('keydown', close)
    window.addEventListener('resize', resize)
    return () => { window.removeEventListener('keydown', close); window.removeEventListener('resize', resize) }
  }, [menuOpen])

  useEffect(() => {
    if (!menuOpen && !selectedProject) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [menuOpen, selectedProject])

  function followMobileLink(id: string) {
    setMenuOpen(false)
    const section = document.getElementById(id)
    if (section) {
      section.tabIndex = -1
      requestAnimationFrame(() => section.focus({ preventScroll: true }))
    }
  }

  return <>
    <a className="skip-link" href="#conteudo">{t("Pular para o conteúdo")}</a>
    <header className="site-header"><div className="reading-progress" ref={progressRef} /><div className="container header-inner">
      <a className="wordmark" href="#inicio" aria-label={t("Gabriel, início")}><span className="brand-icon">g<span>.</span></span><span>gabriel<span className="wordmark-dev">.dev</span></span></a>
      <nav className="desktop-nav" aria-label={t("Navegação principal")}>{navigation.map(item => <a href={`#${item.id}`} key={item.id} className={activeSection === item.id ? 'active' : ''} aria-current={activeSection === item.id ? 'location' : undefined}><TypeText>{t(item.label)}</TypeText></a>)}</nav>
      <div className="header-actions" ref={headerActionsRef}><LanguageSelector /><button className="motion-toggle icon-button" onClick={toggle} aria-label={enabled ? t('Desativar animações') : t('Ativar animações')} aria-pressed={enabled} title={enabled ? t('Desativar animações') : t('Ativar animações')}><Icon name="motion" size={20} /></button><a className="header-contact" href="#contato"><TypeText>{t("Vamos conversar")}</TypeText><Icon name="arrow" size={16} /></a><button ref={toggleRef} className="menu-toggle icon-button" aria-label={menuOpen ? t('Fechar menu') : t('Abrir menu')} aria-expanded={menuOpen} aria-controls="mobile-nav" onClick={() => setMenuOpen(!menuOpen)}><Icon name={menuOpen ? 'close' : 'menu'} /></button></div>
    </div>{menuOpen && <div ref={menuRef} className="mobile-menu" id="mobile-nav"><nav aria-label={t("Navegação móvel")}>{[...navigation, { id: 'contato', label: 'Contato' }].map(item => <a href={`#${item.id}`} key={item.id} aria-current={activeSection === item.id ? 'location' : undefined} onClick={() => followMobileLink(item.id)}>{t(item.label)}<Icon name="arrow" /></a>)}<a className="mobile-github" href={profile.github} target="_blank" rel="noreferrer"><Icon name="github" />{t("Meu GitHub")}<Icon name="arrow" /></a></nav></div>}</header>

    <main id="conteudo" tabIndex={-1}>
      <section className="hero container" id="inicio" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="hero-role"><span /><span>{t('DESENVOLVEDOR FULL STACK')}</span></p>
          <h1 id="hero-title">Gabriel <span>Ferreira Telles</span></h1>
          <p className="hero-specialty">{t('Back-end, APIs e integrações')}</p>
          <p className="hero-description">{t('Desenvolvo APIs REST e aplicações web com Node.js e TypeScript. Na Orpheus, que cofundei, participo da definição do escopo à entrega.')}</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#projetos">{t('Ver projetos')}<Icon name="arrow" size={19} /></a>
            <a className="button resume-download" href={resumeUrl} download={resumeFilename} type="application/pdf"><Icon name="download" size={19} />{t('Baixar currículo')}</a>
          </div>
          <div className="hero-links">
            <a href={profile.github} target="_blank" rel="noreferrer"><Icon name="github" size={19} />GitHub<Icon name="arrow" size={15} /></a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer"><Icon name="linkedin" size={19} />LinkedIn<Icon name="arrow" size={15} /></a>
          </div>
        </div>
        <div className="hero-art">
          <div className="portrait-frame">
            {photoError ? <div className="portrait-fallback" aria-hidden="true">GT</div> : <img className="portrait" src="/foto.jpg" alt={profile.name} width="480" height="520" fetchPriority="high" onError={() => setPhotoError(true)} />}
          </div>
          <div className="portrait-meta">
            <span><Icon name="pin" size={17} />{t('São Paulo, Brasil')}</span>
            <span><span className="status-dot" />{t('Disponível para trabalhar')}</span>
          </div>
        </div>
      </section>
      <Projects onSelect={openProject} suspended={Boolean(selectedProject) || menuOpen} />
      <RecruiterSnapshot onSelect={openProject} />

      <section className="section container about-section" id="sobre" aria-labelledby="about-title"><div className="about-grid"><h2 id="about-title">{t('Sobre mim')}</h2><div className="about-copy"><p>{t("Minha trajetória começa com a formação técnica em Desenvolvimento de Sistemas, em Ituverava. Hoje, curso Engenharia de Software na UNAERP e atuo como desenvolvedor full stack, com foco em back-end.")}</p><p>{t("Desde outubro de 2025, trabalho como freelancer criando APIs REST, modelando dados e integrando aplicações web. Gosto de entender o caminho completo: da necessidade de quem pede uma solução até a experiência de quem vai usá-la.")}</p><p>{t("Também sou cofundador da Orpheus, uma parceria de dois desenvolvedores para projetos freelancer. Participar de todas as etapas me aproxima das decisões técnicas e do contexto de negócio por trás de cada entrega.")}</p><a className="text-link" href="#trajetoria">{t("Conheça minha formação e trajetória")}<Icon name="down" size={16} /></a></div></div><ProfessionalProfile /></section>

      <Stack />

      <CareerJourney />

      <GitHubActivity />

      <Contact />
    </main>
    <footer className="site-footer container"><a className="wordmark" href="#inicio"><span className="brand-icon">g<span>.</span></span><span>gabriel<span className="wordmark-dev">.dev</span></span></a><span>© {new Date().getFullYear()} Gabriel Ferreira Telles.</span><div><a href={profile.github} target="_blank" rel="noreferrer" aria-label={t("GitHub de Gabriel")}><Icon name="github" size={19} /></a><a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label={t("LinkedIn de Gabriel")}><Icon name="linkedin" size={19} /></a><a href="#inicio" aria-label={t("Voltar ao topo")}><Icon name="arrow" size={20} /></a></div></footer>

    <dialog ref={dialogRef} className="project-dialog" aria-labelledby="dialog-title" onCancel={() => setSelectedProject(null)} onClose={() => setSelectedProject(null)} onClick={event => {
      if (event.target === event.currentTarget) { const bounds = event.currentTarget.getBoundingClientRect(); if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) setSelectedProject(null) }
    }}>{selectedProject && <><div className="dialog-top"><span className="section-label">{t('PROJETO /')} {selectedProject.number}</span><button className="icon-button" aria-label={t("Fechar detalhes do projeto")} onClick={() => setSelectedProject(null)} autoFocus><Icon name="close" /></button></div><div className="dialog-layout"><div className="dialog-art"><ProjectVisual type={selectedProject.visual} /><p>{t("Representação conceitual da proposta do projeto.")}</p></div><div className="dialog-content"><span className="dialog-category"><TypeText>{t(selectedProject.category)}</TypeText></span><h2 id="dialog-title"><TypeText>{t(selectedProject.name)}</TypeText></h2>{selectedProject.status && <span className="project-status"><i />{t(selectedProject.status)}</span>}<p className="dialog-description"><TypeText>{t(selectedProject.description)}</TypeText></p><h3><TypeText>{t("O desafio")}</TypeText></h3><p><TypeText>{t(selectedProject.challenge)}</TypeText></p><h3><TypeText>{t("A solução")}</TypeText></h3><p><TypeText>{t(selectedProject.solution)}</TypeText></p><ul>{selectedProject.features.map(feature => <li key={feature}><Icon name="check" size={16} /><TypeText>{t(feature)}</TypeText></li>)}</ul><ProjectEngineering key={selectedProject.id} project={selectedProject} /><div className="project-tags">{selectedProject.tags.map(tag => <span key={tag}>{t(tag)}</span>)}</div>{selectedProject.repo ? <a className="button button-primary dialog-link" href={selectedProject.repo} target="_blank" rel="noreferrer"><Icon name="github" size={19} />{t("Explorar o repositório")}<Icon name="arrow" size={18} /></a> : <p className="development-note">{t("Projeto pessoal em desenvolvimento, conectando eventos de e-commerce à análise do interesse nos produtos.")}</p>}</div></div></>}</dialog>
  </>
}

export default function App() { return <LanguageProvider><MotionProvider><Portfolio /></MotionProvider></LanguageProvider> }
