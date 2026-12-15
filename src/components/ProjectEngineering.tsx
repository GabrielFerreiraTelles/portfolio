import { useLanguage } from '../Language'
import { profile, type Project } from '../data'
import { Icon } from './Icon'

export function ProjectEngineering({ project }: { project: Project }) {
  const { t } = useLanguage()
  const subject = t('Vamos conversar sobre {project} - Gabriel Telles', { project: t(project.name) })

  return <>
    <details className="project-engineering">
      <summary>{t('Por dentro da solução')}<Icon name="down" size={17} /></summary>
      <div className="engineering-content">
        <h3>{t('O fluxo em três etapas')}</h3>
        <ol className="engineering-flow">{project.workflow.map((step, index) => <li key={step}><span aria-hidden="true">0{index + 1}</span><p>{t(step)}</p></li>)}</ol>
        <h3>{t('Competências em contexto')}</h3>
        <p>{t(project.technicalFocus)}</p>
      </div>
    </details>
    <a className="text-link project-conversation" href={`mailto:${profile.email}?subject=${encodeURIComponent(subject)}`}><Icon name="mail" size={17} />{t('Conversar sobre este projeto')}<Icon name="arrow" size={17} /></a>
  </>
}
