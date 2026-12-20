import { useState, type CSSProperties } from 'react'
import { profile, projects, type Project } from '../data'
import { useLanguage } from '../Language'
import { Icon } from './Icon'
import { ProjectCarousel } from './ProjectCarousel'
import { ProjectVisual } from './ProjectVisual'

const categories = ['Todos', 'Produto', 'Automação', 'Site institucional', 'Aplicação desktop'] as const
const featuredProjects = new Set(['observer', 'bot'])
const galleryProjects = [
  ...projects.filter(project => featuredProjects.has(project.id)),
  ...projects.filter(project => !featuredProjects.has(project.id)),
]

type SelectProject = (project: Project, trigger: HTMLButtonElement) => void

function ProjectCard({ project, featured, onSelect }: { project: Project; featured: boolean; onSelect: SelectProject }) {
  const { t } = useLanguage()
  return <article className={featured ? 'gallery-card gallery-card-featured' : 'gallery-card'} style={{ '--accent': project.accent } as CSSProperties}>
    <div className="gallery-art">
      <ProjectVisual type={project.visual} />
      {project.status && <span className="gallery-status"><span />{t(project.status)}</span>}
    </div>
    <div className="gallery-copy">
      <p className="gallery-category">{t(project.category)}</p>
      <h3>{t(project.name)}</h3>
      <p className="gallery-description">{t(project.description)}</p>
      <ul className="gallery-tags">{project.tags.map(tag => <li key={tag}>{t(tag)}</li>)}</ul>
      <button className="gallery-open" type="button" aria-label={t('Ver detalhes de {name}', { name: t(project.name) })} onClick={event => onSelect(project, event.currentTarget)}>
        {t('Ver projeto')}<span><Icon name="arrow" size={19} /></span>
      </button>
    </div>
  </article>
}

export function Projects({ onSelect, suspended }: { onSelect: SelectProject; suspended: boolean }) {
  const { t } = useLanguage()
  const [view, setView] = useState<'grid' | 'carousel'>('carousel')
  const [category, setCategory] = useState<(typeof categories)[number]>('Todos')
  const visibleProjects = galleryProjects.filter(project => category === 'Todos' || project.category === category)
  const count = visibleProjects.length

  return <section className="section projects-section" id="projetos" aria-labelledby="projects-title" data-view={view}>
    <div className="container">
      <div className="work-heading">
        <div>
          <h2 id="projects-title">{t('Projetos selecionados')}</h2>
          <p>{t('Explore o desafio, a solução e as decisões técnicas por trás de cada projeto.')}</p>
        </div>
        <div className="work-actions">
          <div className="work-views" role="group" aria-label={t('Visualização dos projetos')}>
            <button type="button" aria-pressed={view === 'carousel'} onClick={() => setView('carousel')}><Icon name="layers" size={17} />{t('Carrossel')}</button>
            <button type="button" aria-pressed={view === 'grid'} onClick={() => setView('grid')}><Icon name="layout" size={17} />{t('Grade')}</button>
          </div>
          <a className="text-link" href={`${profile.github}?tab=repositories`} target="_blank" rel="noreferrer"><Icon name="github" size={19} />{t('Todos os repositórios')}<Icon name="arrow" size={17} /></a>
        </div>
      </div>
      {view === 'grid' && <div className="work-toolbar">
        <div className="work-filters" role="group" aria-label={t('Filtrar projetos por categoria')}>
          {categories.map(item => <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)}>{t(item)}</button>)}
        </div>
      </div>}
    </div>
    {view === 'grid' ? <div className="container">
      <p className="sr-only" role="status">{count === 1 ? t('1 projeto exibido') : t('{count} projetos exibidos', { count })}</p>
      <div className={category === 'Todos' ? 'work-grid' : 'work-grid work-grid-filtered'}>
        {visibleProjects.map(project => <ProjectCard key={project.id} project={project} featured={category === 'Todos' && featuredProjects.has(project.id)} onSelect={onSelect} />)}
      </div>
    </div> : <ProjectCarousel onSelect={onSelect} suspended={suspended} />}
  </section>
}
