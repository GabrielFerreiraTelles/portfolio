import { useLanguage } from '../Language'
import { memo } from 'react'
import { Icon, type IconName } from './Icon'
import { TypeText } from './Motion'

// Matches the technologies and practices in Gabriel's original Portuguese CV.
const technologies: { name: string; symbol?: string; icon?: IconName; accent?: string }[] = [
  { name: 'Node.js', symbol: 'JS' },
  { name: 'TypeScript', symbol: 'TS' },
  { name: 'Golang', symbol: 'Go', accent: '#9bc8d1' },
  { name: 'Docker', icon: 'layers', accent: '#9cbbe6' },
  { name: 'Python', symbol: 'Py' },
  { name: 'React', symbol: '⚛' },
  { name: 'Next.js', symbol: 'N' },
  { name: 'Tailwind CSS', symbol: '~' },
  { name: 'JavaScript', symbol: 'JS' },
  { name: 'PostgreSQL', icon: 'database' },
  { name: 'MySQL', icon: 'database' },
  { name: 'MariaDB', icon: 'database' },
  { name: 'Firebase', icon: 'spark' },
  { name: 'Shell Script', icon: 'terminal' },
  { name: 'Linux', icon: 'terminal' },
  { name: 'Git', icon: 'code' },
  { name: 'GitHub', icon: 'github' },
  { name: 'Git Flow', icon: 'layers' },
  { name: 'APIs REST', icon: 'code' },
  { name: 'Modelagem de dados', icon: 'database' },
  { name: 'Scrum', icon: 'layers' },
  { name: 'Kanban', icon: 'layout' },
  { name: 'Clean Code', icon: 'check' },
]

export const TechnologyRibbon = memo(function TechnologyRibbon() {
  const { t } = useLanguage()
  return <section className="technology-ribbon" aria-labelledby="technology-ribbon-title"><div className="container technology-ribbon-inner"><h2 id="technology-ribbon-title"><TypeText>{t("TECNOLOGIA A SERVIÇO DE IDEIAS")}</TypeText></h2><div className="technology-window"><div className="technology-track">{[0, 1].map(copy => <ul key={copy} className="technology-list" aria-label={copy === 0 ? t('Tecnologias e práticas do currículo') : undefined} aria-hidden={copy === 1 ? true : undefined}>{technologies.map(technology => <li key={technology.name}><span aria-hidden="true" className="technology-symbol" style={{ color: technology.accent }}>{technology.icon ? <Icon name={technology.icon} size={19} /> : technology.symbol}</span><span>{t(technology.name)}</span></li>)}</ul>)}</div></div></div></section>
})
