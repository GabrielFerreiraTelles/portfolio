import { profile } from '../data'
import { useLanguage } from '../Language'
import { Icon } from './Icon'

const evidence = [
  { title: 'Dados com contexto', description: 'Contribuições do perfil e commits públicos têm contagens e coberturas separadas.', path: 'server/github-dashboard.mjs' },
  { title: 'Falhas previstas', description: 'Um registro verificado preserva os dados quando a consulta ao GitHub falha ou retorna uma visão incompleta.', path: 'server/github-dashboard.mjs' },
  { title: 'Privacidade na implementação', description: 'O token fica no servidor. A atividade privada chega à interface somente em contagens agregadas.', path: 'server/github-dashboard.mjs' },
  { title: 'Comportamento testado', description: 'Os testes cobrem cache, falhas da API e preservação dos dados verificados.', path: 'server/api.test.mjs' },
]

export function PortfolioEvidence() {
  const { t } = useLanguage()
  return <details className="portfolio-evidence">
    <summary><span><Icon name="code" size={19} /><span>{t('Este portfólio também tem engenharia por trás')}<small>{t('Veja decisões e código desta aplicação')}</small></span></span><Icon name="down" size={18} /></summary>
    <div className="portfolio-evidence-content">
      <div className="portfolio-evidence-grid">{evidence.map(item => <article key={item.title}><h3>{t(item.title)}</h3><p>{t(item.description)}</p><a className="text-link" href={`${profile.portfolioRepository}/blob/master/${item.path}`} target="_blank" rel="noreferrer" aria-label={t('Ver código: {topic}', { topic: t(item.title) })}>{t('Ver código')}<Icon name="arrow" size={16} /></a></article>)}</div>
      <a className="text-link" href={profile.portfolioRepository} target="_blank" rel="noreferrer"><Icon name="github" size={18} />{t('Explorar o código deste portfólio')}<Icon name="arrow" size={17} /></a>
    </div>
  </details>
}
