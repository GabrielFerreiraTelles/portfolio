import { LanguageProvider, LanguageSelector, useLanguage } from './Language'
import { useCallback, useEffect, useRef, useState } from 'react'
import { profile, stack, type Project } from './data'
import { Icon } from './components/Icon'
import { ProjectVisual } from './components/ProjectVisual'
import { ProjectCarousel } from './components/ProjectCarousel'
import { GitHubActivity } from './components/GitHubActivity'
import { CareerJourney, ProfessionalProfile } from './components/Career'
import { TechnologyRibbon } from './components/TechnologyRibbon'
import { RecruiterSnapshot } from './components/RecruiterSnapshot'
import { ProjectEngineering } from './components/ProjectEngineering'
import { MotionProvider, Reveal, TypeText, useMotion } from './components/Motion'

const navigation = [{ id: 'sobre', label: 'Sobre' }, { id: 'projetos', label: 'Projetos' }, { id: 'atividade', label: 'Atividade' }, { id: 'stack', label: 'Stack' }, { id: 'trajetoria', label: 'Trajetória' }]

function Portfolio() {
  const { language, t } = useLanguage()
  const resumeUrl = language === 'en' ? profile.resumeEnglish : profile.resume
  const resumeFilename = language === 'en' ? 'Gabriel_Ferreira_Telles_Resume.pdf' : 'Gabriel_Ferreira_Telles_Curriculo.pdf'
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('inicio')
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle')
  const [photoError, setPhotoError] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const projectTriggerRef = useRef<HTMLButtonElement | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const headerActionsRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const { enabled, toggle } = useMotion()
  const openProject = useCallback((project: Project, trigger: HTMLButtonElement) => {
    projectTriggerRef.current = trigger
    setSelectedProject(project)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setActiveSection(entry.target.id)
    }, { rootMargin: '-15% 0px -55% 0px', threshold: 0 })
    document.querySelectorAll('main > section[id]').forEach(section => observer.observe(section))
    const update = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${height > 0 ? window.scrollY / height : 0})`
    }
    window.addEventListener('scroll', update, { passive: true })
    return () => { observer.disconnect(); window.removeEventListener('scroll', update) }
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
  useEffect(() => () => clearTimeout(copyTimer.current), [])

  async function copyEmail() {
    try { await navigator.clipboard.writeText(profile.email); setCopyStatus('copied') }
    catch { setCopyStatus('error') }
    clearTimeout(copyTimer.current)
    copyTimer.current = setTimeout(() => setCopyStatus('idle'), 4000)
  }

  return <>
    <a className="skip-link" href="#conteudo">{t("Pular para o conteúdo")}</a>
    <header className="site-header"><div className="reading-progress" ref={progressRef} /><div className="container header-inner">
      <a className="wordmark" href="#inicio" aria-label={t("Gabriel, início")}><span className="brand-icon">g<span>.</span></span><span>gabriel<span className="wordmark-dev">.dev</span></span></a>
      <nav className="desktop-nav" aria-label={t("Navegação principal")}>{navigation.map(item => <a href={`#${item.id}`} key={item.id} className={activeSection === item.id ? 'active' : ''} aria-current={activeSection === item.id ? 'location' : undefined}><TypeText>{t(item.label)}</TypeText></a>)}</nav>
      <div className="header-actions" ref={headerActionsRef}><LanguageSelector /><button className="motion-toggle icon-button" onClick={toggle} aria-label={enabled ? t('Desativar animações') : t('Ativar animações')} aria-pressed={enabled} title={enabled ? t('Desativar animações') : t('Ativar animações')}><Icon name="motion" size={20} /></button><a className="header-contact" href="#contato"><TypeText>{t("Vamos conversar")}</TypeText><Icon name="arrow" size={16} /></a><button ref={toggleRef} className="menu-toggle icon-button" aria-label={menuOpen ? t('Fechar menu') : t('Abrir menu')} aria-expanded={menuOpen} aria-controls="mobile-nav" onClick={() => setMenuOpen(!menuOpen)}><Icon name={menuOpen ? 'close' : 'menu'} /></button></div>
    </div>{menuOpen && <div ref={menuRef} className="mobile-menu" id="mobile-nav"><nav aria-label={t("Navegação móvel")}>{[...navigation, { id: 'contato', label: 'Contato' }].map((item, index) => <a href={`#${item.id}`} key={item.id} onClick={() => setMenuOpen(false)}><span>0{index + 1}</span><TypeText>{t(item.label)}</TypeText><Icon name="arrow" /></a>)}<a className="mobile-github" href={profile.github} target="_blank" rel="noreferrer"><Icon name="github" />{t("Meu GitHub")}<Icon name="arrow" /></a></nav></div>}</header>

    <main id="conteudo" tabIndex={-1}>
      <section className="hero container" id="inicio" aria-labelledby="hero-title">
        <div className="hero-copy"><div className="availability"><span className="status-dot" /><TypeText>{t("Disponível para projetos e oportunidades")}</TypeText></div><p className="hero-intro"><TypeText>{t("Olá, eu sou Gabriel Telles.")}</TypeText><span className="hello-wave" aria-hidden="true">✳</span></p><h1 id="hero-title"><TypeText>{t("Ideias em código.")}<br />{t("Problemas")}<br /><span className="accent">{t("resolvidos.")}</span></TypeText></h1><p className="hero-description"><TypeText>{t("Desenvolvedor full stack com foco em Node.js e TypeScript. Cofundador da Orpheus, conecto APIs, dados e interfaces para tirar projetos do papel.")}</TypeText></p><div className="hero-actions"><a className="button button-primary" href="#projetos"><TypeText>{t("Explore meus projetos")}</TypeText><Icon name="arrow" size={19} /></a><a className="button button-quiet resume-download" href={resumeUrl} download={resumeFilename} type="application/pdf"><Icon name="download" size={19} /><TypeText>{t("Baixar currículo")}</TypeText><span className="resume-format">PDF</span></a></div><div className="hero-footnote"><span><Icon name="pin" size={14} /><TypeText>{t("São Paulo, Brasil")}</TypeText></span><i /><TypeText>{t("Do back-end à experiência final.")}</TypeText></div></div>
        <Reveal className="hero-art"><div className="art-coordinate coordinate-top"><span>{t("POR TRÁS DO CÓDIGO")}</span><span>01 — GT</span></div><div className="portrait-frame">{photoError ? <div className="portrait-fallback">GT<span>Gabriel Ferreira Telles</span></div> : <img className="portrait" src="/foto.jpg" alt="Gabriel Ferreira Telles" width="480" height="520" fetchPriority="high" onError={() => setPhotoError(true)} />}<div className="portrait-overlay" /><div className="portrait-caption"><span><TypeText>{t("CONSTRUINDO PARA A WEB")}</TypeText></span><strong><TypeText>Gabriel Ferreira Telles</TypeText></strong><small><TypeText>{t("Full stack · foco em back-end")}</TypeText></small></div><span className="portrait-cross cross-one">+</span><span className="portrait-cross cross-two">+</span></div><div className="floating-code"><span className="code-icon"><Icon name="code" size={24} /></span><div><span><TypeText>{t("Foco no que importa.")}</TypeText></span><strong><TypeText>{t("Construir. Aprender. Evoluir.")}</TypeText></strong></div><span className="status-dot" /></div></Reveal>
        <div className="hero-bottom"><a href="#perfil"><span className="scroll-indicator"><Icon name="down" size={16} /></span><TypeText>{t("Conheça meu perfil em 30 segundos")}</TypeText></a><span className="hero-index">{t("PORTFÓLIO")} <span>/</span> {new Date().getFullYear()}</span></div>
      </section>
      <TechnologyRibbon />
      <RecruiterSnapshot onSelect={openProject} />

      <section className="section container about-section" id="sobre" aria-labelledby="about-title"><div className="section-label"><TypeText>{t("01 / SOBRE MIM")}</TypeText><span className="label-line" /><span className="label-end">{t("LÓGICA COM PROPÓSITO")}</span></div><div className="about-grid"><div><h2 id="about-title"><TypeText>{t("Curiosidade na origem.")}<br /><span className="muted">{t("Clareza na solução.")}</span></TypeText></h2><div className="about-signature"><Icon name="code" size={23} /><TypeText>{t("O detalhe faz parte da entrega.")}</TypeText></div></div><div className="about-copy"><p><TypeText>{t("Minha trajetória começa com a formação técnica em Desenvolvimento de Sistemas, em Ituverava. Hoje, curso Engenharia de Software na UNAERP e atuo como desenvolvedor full stack, com foco em back-end.")}</TypeText></p><p><TypeText>{t("Desde outubro de 2025, trabalho como freelancer criando APIs REST, modelando dados e integrando aplicações web. Gosto de entender o caminho completo: da necessidade de quem pede uma solução até a experiência de quem vai usá-la.")}</TypeText></p><p><TypeText>{t("Também sou cofundador da Orpheus, uma parceria de dois desenvolvedores para projetos freelancer. Participar de todas as etapas me aproxima das decisões técnicas e do contexto de negócio por trás de cada entrega.")}</TypeText></p><a className="text-link" href="#trajetoria"><TypeText>{t("Conheça minha formação e trajetória")}</TypeText><Icon name="down" size={16} /></a></div></div><ProfessionalProfile /></section>

      <section className="section projects-section" id="projetos" aria-labelledby="projects-title"><div className="container"><div className="section-label"><TypeText>{t("02 / PROJETOS SELECIONADOS")}</TypeText><span className="label-line" /><span className="label-end">{t("06 PROJETOS · DIFERENTES DESAFIOS")}</span></div><div className="section-heading"><h2 id="projects-title"><TypeText>{t("Menos discurso.")}<br /><span className="muted">{t("Mais código em prática.")}</span></TypeText></h2><p><TypeText>{t("Da presença digital à automação.")}<br />{t("Explore o que venho construindo.")}</TypeText></p></div></div><ProjectCarousel onSelect={openProject} suspended={Boolean(selectedProject) || menuOpen} /><div className="container projects-footer"><span><TypeText>{t("Cada projeto começa com um problema real.")}</TypeText></span><a className="text-link" href={`${profile.github}?tab=repositories`} target="_blank" rel="noreferrer"><Icon name="github" size={18} /><TypeText>{t("Todos os repositórios")}</TypeText><Icon name="arrow" size={16} /></a></div></section>

      <GitHubActivity />

      <section className="section container stack-section" id="stack" aria-labelledby="stack-title"><div className="section-label"><TypeText>{t("04 / FERRAMENTAS & TECNOLOGIAS")}</TypeText><span className="label-line" /></div><div className="section-heading"><h2 id="stack-title"><TypeText>{t("A ferramenta certa.")}<br /><span className="muted">{t("Para cada desafio.")}</span></TypeText></h2><p><TypeText>{t("Minha base é o back-end.")}<br />{t("Minha visão acompanha a aplicação inteira.")}</TypeText></p></div><Reveal className="stack-grid">{stack.map(group => <article className="stack-card" key={group.title}><div className="stack-card-top"><span className="stack-icon"><Icon name={group.icon} size={24} /></span><span>/{group.number}</span></div><h3><TypeText>{t(group.title)}</TypeText></h3><p><TypeText>{t(group.description)}</TypeText></p><div className="stack-tags">{group.technologies.map(technology => <span key={technology}><TypeText>{t(technology)}</TypeText></span>)}</div></article>)}</Reveal></section>

      <CareerJourney />

      <section className="contact-section" id="contato" aria-labelledby="contact-title"><div className="container contact-inner"><div className="section-label"><TypeText>{t("06 / VAMOS CONVERSAR")}</TypeText></div><span className="contact-star" aria-hidden="true">✳</span><h2 id="contact-title"><TypeText>{t("Uma boa conversa.")}<br /><span className="accent">{t("O próximo grande projeto.")}</span></TypeText></h2><p><TypeText>{t("Tem uma ideia, um desafio técnico ou uma oportunidade?")} <br />{t("Vamos descobrir o que podemos construir juntos.")}</TypeText></p><div className="contact-actions"><a className="button button-primary" href={`mailto:${profile.email}`}><Icon name="mail" size={19} /><TypeText>{t("Me envie um e-mail")}</TypeText><Icon name="arrow" size={18} /></a><a className="button button-secondary" href={profile.linkedin} target="_blank" rel="noreferrer"><Icon name="linkedin" size={18} /><TypeText>{t("Conectar no LinkedIn")}</TypeText><Icon name="arrow" size={16} /></a><a className="button button-secondary resume-download" href={resumeUrl} download={resumeFilename} type="application/pdf"><Icon name="download" size={18} /><TypeText>{t("Baixar currículo")}</TypeText><span className="resume-format">PDF</span></a></div><div className="email-row"><a href={`mailto:${profile.email}`}><TypeText>{profile.email}</TypeText></a><button className="icon-button" onClick={copyEmail} aria-label={t("Copiar endereço de e-mail")}><Icon name={copyStatus === 'copied' ? 'check' : 'copy'} size={17} /></button></div><p className="copy-feedback" role="status">{copyStatus === 'copied' ? t('E-mail copiado!') : copyStatus === 'error' ? t('Selecione o endereço de e-mail para copiar.') : ''}</p><div className="contact-note"><span className="status-dot" /><TypeText>{t("Aberto a projetos freelance e oportunidades em desenvolvimento.")}</TypeText></div></div></section>
    </main>
    <footer className="site-footer container"><a className="wordmark" href="#inicio"><span className="brand-icon">g<span>.</span></span><span>gabriel<span className="wordmark-dev">.dev</span></span></a><span>© {new Date().getFullYear()} Gabriel Ferreira Telles.</span><div><a href={profile.github} target="_blank" rel="noreferrer" aria-label={t("GitHub de Gabriel")}><Icon name="github" size={19} /></a><a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label={t("LinkedIn de Gabriel")}><Icon name="linkedin" size={19} /></a><a href="#inicio" aria-label={t("Voltar ao topo")}><Icon name="arrow" size={20} /></a></div></footer>

    <dialog ref={dialogRef} className="project-dialog" aria-labelledby="dialog-title" onCancel={() => setSelectedProject(null)} onClose={() => setSelectedProject(null)} onClick={event => {
      if (event.target === event.currentTarget) { const bounds = event.currentTarget.getBoundingClientRect(); if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) setSelectedProject(null) }
    }}>{selectedProject && <><div className="dialog-top"><span className="section-label">{t('PROJETO /')} {selectedProject.number}</span><button className="icon-button" aria-label={t("Fechar detalhes do projeto")} onClick={() => setSelectedProject(null)} autoFocus><Icon name="close" /></button></div><div className="dialog-layout"><div className="dialog-art"><ProjectVisual type={selectedProject.visual} /><p>{t("Representação conceitual da proposta do projeto.")}</p></div><div className="dialog-content"><span className="dialog-category"><TypeText>{t(selectedProject.category)}</TypeText></span><h2 id="dialog-title"><TypeText>{t(selectedProject.name)}</TypeText></h2>{selectedProject.status && <span className="project-status"><i />{t(selectedProject.status)}</span>}<p className="dialog-description"><TypeText>{t(selectedProject.description)}</TypeText></p><h3><TypeText>{t("O desafio")}</TypeText></h3><p><TypeText>{t(selectedProject.challenge)}</TypeText></p><h3><TypeText>{t("A solução")}</TypeText></h3><p><TypeText>{t(selectedProject.solution)}</TypeText></p><ul>{selectedProject.features.map(feature => <li key={feature}><Icon name="check" size={16} /><TypeText>{t(feature)}</TypeText></li>)}</ul><ProjectEngineering key={selectedProject.id} project={selectedProject} /><div className="project-tags">{selectedProject.tags.map(tag => <span key={tag}>{t(tag)}</span>)}</div>{selectedProject.repo ? <a className="button button-primary dialog-link" href={selectedProject.repo} target="_blank" rel="noreferrer"><Icon name="github" size={19} />{t("Explorar o repositório")}<Icon name="arrow" size={18} /></a> : <p className="development-note">{t("Projeto pessoal em desenvolvimento, conectando eventos de e-commerce à análise do interesse nos produtos.")}</p>}</div></div></>}</dialog>
  </>
}

export default function App() { return <LanguageProvider><MotionProvider><Portfolio /></MotionProvider></LanguageProvider> }
