import { stack } from '../data'
import { useLanguage } from '../Language'
import { Icon } from './Icon'
import { Reveal } from './Motion'

export function Stack() {
  const { t } = useLanguage()
  return <section className="section container stack-section" id="stack" aria-labelledby="stack-title">
    <div className="section-heading"><h2 id="stack-title">{t('Stack técnica')}</h2><p>{t('Ferramentas que uso em APIs, dados e interfaces web.')}</p></div>
    <Reveal className="stack-workbench">
      <article className="stack-primary">
        <span className="mini-eyebrow"><span className="status-dot" />{t('MEU FOCO PRINCIPAL')}</span>
        <div className="stack-primary-mark" aria-hidden="true"><Icon name="terminal" size={42} /><span>TS</span></div>
        <h3>Node.js <span>& TypeScript</span></h3>
        <p>{t('Da regra de negócio à API. Da API à experiência de quem usa.')}</p>
        <div className="stack-primary-tags"><span>{t('APIs REST')}</span><span>{t('Modelagem de dados')}</span><span>{t('Integrações')}</span></div>
        <a className="text-link" href="#perfil">{t('Veja essa base em prática')}<Icon name="arrow" size={18} /></a>
      </article>
      <div className="stack-capabilities">{stack.map(group => <article className="stack-capability" key={group.title}>
        <span className="stack-capability-icon"><Icon name={group.icon} size={21} /></span>
        <div><div className="stack-capability-heading"><h3>{t(group.title)}</h3></div><ul>{group.technologies.map(technology => <li key={technology}>{t(technology)}</li>)}</ul></div>
      </article>)}</div>
    </Reveal>
  </section>
}
