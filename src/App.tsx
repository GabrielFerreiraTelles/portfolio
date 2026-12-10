import { useEffect, useRef, useState } from 'react'
import { profile, stack, type Project } from './data'
import { Icon } from './components/Icon'
import { ProjectVisual } from './components/ProjectVisual'
import { ProjectCarousel } from './components/ProjectCarousel'
import { GitHubActivity } from './components/GitHubActivity'
import { CareerJourney, ProfessionalProfile } from './components/Career'
import { TechnologyRibbon } from './components/TechnologyRibbon'
import { MotionProvider, Reveal, TypeText, useMotion } from './components/Motion'

const navigation = [{ id: 'sobre', label: 'Sobre' }, { id: 'projetos', label: 'Projetos' }, { id: 'atividade', label: 'Atividade' }, { id: 'stack', label: 'Stack' }, { id: 'trajetoria', label: 'Trajetória' }]

function Portfolio() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('inicio')
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [copyStatus, setCopyStatus] = useState('')
  const [photoError, setPhotoError] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const { enabled, toggle } = useMotion()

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
    else dialogRef.current?.close()
  }, [selectedProject])

  useEffect(() => {
    if (!menuOpen) return
    menuRef.current?.querySelector<HTMLAnchorElement>('a')?.focus()
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setMenuOpen(false); toggleRef.current?.focus() }
      if (event.key === 'Tab') {
        const links = Array.from(menuRef.current?.querySelectorAll<HTMLElement>('a, button') ?? [])
        const first = toggleRef.current
        const last = links[links.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
      }
    }
    const resize = () => { if (window.innerWidth > 1050) setMenuOpen(false) }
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
    try { await navigator.clipboard.writeText(profile.email); setCopyStatus('E-mail copiado!') }
    catch { setCopyStatus('Selecione o endereço de e-mail para copiar.') }
    clearTimeout(copyTimer.current)
    copyTimer.current = setTimeout(() => setCopyStatus(''), 4000)
  }

  return <>
    <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
    <header className="site-header"><div className="reading-progress" ref={progressRef} /><div className="container header-inner">
      <a className="wordmark" href="#inicio" aria-label="Gabriel, início"><span className="brand-icon">g<span>.</span></span><span>gabriel<span className="wordmark-dev">.dev</span></span></a>
      <nav className="desktop-nav" aria-label="Navegação principal">{navigation.map(item => <a href={`#${item.id}`} key={item.id} className={activeSection === item.id ? 'active' : ''} aria-current={activeSection === item.id ? 'location' : undefined}><TypeText>{item.label}</TypeText></a>)}</nav>
      <div className="header-actions"><button className="motion-toggle icon-button" onClick={toggle} aria-label={enabled ? 'Desativar animações' : 'Ativar animações'} aria-pressed={enabled} title={enabled ? 'Desativar animações' : 'Ativar animações'}><Icon name="motion" size={20} /></button><a className="header-contact" href="#contato"><TypeText>Vamos conversar</TypeText><Icon name="arrow" size={16} /></a><button ref={toggleRef} className="menu-toggle icon-button" aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menuOpen} aria-controls="mobile-nav" onClick={() => setMenuOpen(!menuOpen)}><Icon name={menuOpen ? 'close' : 'menu'} /></button></div>
    </div>{menuOpen && <div ref={menuRef} className="mobile-menu" id="mobile-nav"><nav aria-label="Navegação móvel">{[...navigation, { id: 'contato', label: 'Contato' }].map((item, index) => <a href={`#${item.id}`} key={item.id} onClick={() => setMenuOpen(false)}><span>0{index + 1}</span><TypeText>{item.label}</TypeText><Icon name="arrow" /></a>)}<a className="mobile-github" href={profile.github} target="_blank" rel="noreferrer"><Icon name="github" />Meu GitHub<Icon name="arrow" /></a></nav></div>}</header>

    <main id="conteudo" tabIndex={-1}>
      <section className="hero container" id="inicio" aria-labelledby="hero-title">
        <div className="hero-copy"><div className="availability"><span className="status-dot" /><TypeText>Disponível para projetos e oportunidades</TypeText></div><p className="hero-intro"><TypeText>Olá, eu sou Gabriel Telles.</TypeText><span className="hello-wave" aria-hidden="true">✳</span></p><h1 id="hero-title"><TypeText>Ideias em código.<br />Problemas<br /><span className="accent">resolvidos.</span></TypeText></h1><p className="hero-description"><TypeText>Desenvolvedor full stack com foco em Node.js e TypeScript. Cofundador da Orpheus, conecto APIs, dados e interfaces para tirar projetos do papel.</TypeText></p><div className="hero-actions"><a className="button button-primary" href="#projetos"><TypeText>Explore meus projetos</TypeText><Icon name="arrow" size={19} /></a><a className="button button-quiet resume-download" href={profile.resume} download="Gabriel_Ferreira_Telles_Curriculo.pdf" type="application/pdf"><Icon name="download" size={19} /><TypeText>Baixar currículo</TypeText><span className="resume-format">PDF</span></a></div><div className="hero-footnote"><span><Icon name="pin" size={14} /><TypeText>São Paulo, Brasil</TypeText></span><i /><TypeText>Do back-end à experiência final.</TypeText></div></div>
        <Reveal className="hero-art"><div className="art-coordinate coordinate-top"><span>POR TRÁS DO CÓDIGO</span><span>01 — GT</span></div><div className="portrait-frame">{photoError ? <div className="portrait-fallback">GT<span>Gabriel Ferreira Telles</span></div> : <img className="portrait" src="/foto.jpg" alt="Gabriel Ferreira Telles" width="480" height="520" fetchPriority="high" onError={() => setPhotoError(true)} />}<div className="portrait-overlay" /><div className="portrait-caption"><span><TypeText>CONSTRUINDO PARA A WEB</TypeText></span><strong><TypeText>Gabriel Ferreira Telles</TypeText></strong><small><TypeText>Full stack · foco em back-end</TypeText></small></div><span className="portrait-cross cross-one">+</span><span className="portrait-cross cross-two">+</span></div><div className="floating-code"><span className="code-icon"><Icon name="code" size={24} /></span><div><span><TypeText>Foco no que importa.</TypeText></span><strong><TypeText>Construir. Aprender. Evoluir.</TypeText></strong></div><span className="status-dot" /></div></Reveal>
        <div className="hero-bottom"><a href="#sobre"><span className="scroll-indicator"><Icon name="down" size={16} /></span><TypeText>Continue explorando</TypeText></a><span className="hero-index">PORTFÓLIO <span>/</span> {new Date().getFullYear()}</span></div>
      </section>
      <TechnologyRibbon />

      <section className="section container about-section" id="sobre" aria-labelledby="about-title"><div className="section-label"><TypeText>01 / SOBRE MIM</TypeText><span className="label-line" /><span className="label-end">LÓGICA COM PROPÓSITO</span></div><div className="about-grid"><div><h2 id="about-title"><TypeText>Curiosidade na origem.<br /><span className="muted">Clareza na solução.</span></TypeText></h2><div className="about-signature"><Icon name="code" size={23} /><TypeText>O detalhe faz parte da entrega.</TypeText></div></div><div className="about-copy"><p><TypeText>Minha trajetória começa com a formação técnica em Desenvolvimento de Sistemas, em Ituverava. Hoje, curso Engenharia de Software na UNAERP e atuo como desenvolvedor full stack, com foco em back-end.</TypeText></p><p><TypeText>Desde outubro de 2025, trabalho como freelancer criando APIs REST, modelando dados e integrando aplicações web. Gosto de entender o caminho completo: da necessidade de quem pede uma solução até a experiência de quem vai usá-la.</TypeText></p><p><TypeText>Também sou cofundador da Orpheus, uma parceria de dois desenvolvedores para projetos freelancer. Participar de todas as etapas me aproxima das decisões técnicas e do contexto de negócio por trás de cada entrega.</TypeText></p><a className="text-link" href="#trajetoria"><TypeText>Conheça minha formação e trajetória</TypeText><Icon name="down" size={16} /></a></div></div><ProfessionalProfile /></section>

      <section className="section projects-section" id="projetos" aria-labelledby="projects-title"><div className="container"><div className="section-label"><TypeText>02 / PROJETOS SELECIONADOS</TypeText><span className="label-line" /><span className="label-end">06 PROJETOS · DIFERENTES DESAFIOS</span></div><div className="section-heading"><h2 id="projects-title"><TypeText>Menos discurso.<br /><span className="muted">Mais código em prática.</span></TypeText></h2><p><TypeText>Da presença digital à automação.<br />Explore o que venho construindo.</TypeText></p></div></div><ProjectCarousel onSelect={setSelectedProject} suspended={Boolean(selectedProject) || menuOpen} /><div className="container projects-footer"><span><TypeText>Cada projeto começa com um problema real.</TypeText></span><a className="text-link" href={`${profile.github}?tab=repositories`} target="_blank" rel="noreferrer"><Icon name="github" size={18} /><TypeText>Todos os repositórios</TypeText><Icon name="arrow" size={16} /></a></div></section>

      <GitHubActivity />

      <section className="section container stack-section" id="stack" aria-labelledby="stack-title"><div className="section-label"><TypeText>04 / FERRAMENTAS & TECNOLOGIAS</TypeText><span className="label-line" /></div><div className="section-heading"><h2 id="stack-title"><TypeText>A ferramenta certa.<br /><span className="muted">Para cada desafio.</span></TypeText></h2><p><TypeText>Minha base é o back-end.<br />Minha visão acompanha a aplicação inteira.</TypeText></p></div><Reveal className="stack-grid">{stack.map(group => <article className="stack-card" key={group.title}><div className="stack-card-top"><span className="stack-icon"><Icon name={group.icon} size={24} /></span><span>/{group.number}</span></div><h3><TypeText>{group.title}</TypeText></h3><p><TypeText>{group.description}</TypeText></p><div className="stack-tags">{group.technologies.map(technology => <span key={technology}><TypeText>{technology}</TypeText></span>)}</div></article>)}</Reveal></section>

      <CareerJourney />

      <section className="contact-section" id="contato" aria-labelledby="contact-title"><div className="container contact-inner"><div className="section-label"><TypeText>06 / VAMOS CONVERSAR</TypeText></div><span className="contact-star" aria-hidden="true">✳</span><h2 id="contact-title"><TypeText>Uma boa conversa.<br /><span className="accent">O próximo grande projeto.</span></TypeText></h2><p><TypeText>Tem uma ideia, um desafio técnico ou uma oportunidade? <br />Vamos descobrir o que podemos construir juntos.</TypeText></p><div className="contact-actions"><a className="button button-primary" href={`mailto:${profile.email}`}><Icon name="mail" size={19} /><TypeText>Me envie um e-mail</TypeText><Icon name="arrow" size={18} /></a><a className="button button-secondary" href={profile.linkedin} target="_blank" rel="noreferrer"><Icon name="linkedin" size={18} /><TypeText>Conectar no LinkedIn</TypeText><Icon name="arrow" size={16} /></a><a className="button button-secondary resume-download" href={profile.resume} download="Gabriel_Ferreira_Telles_Curriculo.pdf" type="application/pdf"><Icon name="download" size={18} /><TypeText>Baixar currículo</TypeText><span className="resume-format">PDF</span></a></div><div className="email-row"><a href={`mailto:${profile.email}`}><TypeText>{profile.email}</TypeText></a><button className="icon-button" onClick={copyEmail} aria-label="Copiar endereço de e-mail"><Icon name={copyStatus === 'E-mail copiado!' ? 'check' : 'copy'} size={17} /></button></div><p className="copy-feedback" role="status">{copyStatus}</p><div className="contact-note"><span className="status-dot" /><TypeText>Aberto a projetos freelance e oportunidades em desenvolvimento.</TypeText></div></div></section>
    </main>
    <footer className="site-footer container"><a className="wordmark" href="#inicio"><span className="brand-icon">g<span>.</span></span><span>gabriel<span className="wordmark-dev">.dev</span></span></a><span>© {new Date().getFullYear()} Gabriel Ferreira Telles.</span><div><a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub de Gabriel"><Icon name="github" size={19} /></a><a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn de Gabriel"><Icon name="linkedin" size={19} /></a><a href="#inicio" aria-label="Voltar ao topo"><Icon name="arrow" size={20} /></a></div></footer>

    <dialog ref={dialogRef} className="project-dialog" aria-labelledby="dialog-title" onCancel={() => setSelectedProject(null)} onClose={() => setSelectedProject(null)} onClick={event => {
      if (event.target === event.currentTarget) { const bounds = event.currentTarget.getBoundingClientRect(); if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) setSelectedProject(null) }
    }}>{selectedProject && <><div className="dialog-top"><span className="section-label">PROJETO / {selectedProject.number}</span><button className="icon-button" aria-label="Fechar detalhes do projeto" onClick={() => setSelectedProject(null)} autoFocus><Icon name="close" /></button></div><div className="dialog-layout"><div className="dialog-art"><ProjectVisual type={selectedProject.visual} /><p>Representação conceitual da proposta do projeto.</p></div><div className="dialog-content"><span className="dialog-category"><TypeText>{selectedProject.category}</TypeText></span><h2 id="dialog-title"><TypeText>{selectedProject.name}</TypeText></h2>{selectedProject.status && <span className="project-status"><i />{selectedProject.status}</span>}<p className="dialog-description"><TypeText>{selectedProject.description}</TypeText></p><h3><TypeText>O desafio</TypeText></h3><p><TypeText>{selectedProject.challenge}</TypeText></p><h3><TypeText>A solução</TypeText></h3><p><TypeText>{selectedProject.solution}</TypeText></p><ul>{selectedProject.features.map(feature => <li key={feature}><Icon name="check" size={16} /><TypeText>{feature}</TypeText></li>)}</ul><div className="project-tags">{selectedProject.tags.map(tag => <span key={tag}>{tag}</span>)}</div>{selectedProject.repo ? <a className="button button-primary dialog-link" href={selectedProject.repo} target="_blank" rel="noreferrer"><Icon name="github" size={19} />Explorar o repositório<Icon name="arrow" size={18} /></a> : <p className="development-note">Projeto pessoal em desenvolvimento, conectando eventos de e-commerce à análise do interesse nos produtos.</p>}</div></div></>}</dialog>
  </>
}

export default function App() { return <MotionProvider><Portfolio /></MotionProvider> }
