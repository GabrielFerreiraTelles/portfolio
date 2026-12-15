import { useLanguage } from '../Language'
import { memo } from 'react'
import { profile } from '../data'
import { Icon, type IconName } from './Icon'
import { Reveal, TypeText } from './Motion'

export const ProfessionalProfile = memo(function ProfessionalProfile() {
  const { t } = useLanguage()
  return <Reveal className="professional-profile" >
    <div className="professional-heading"><span className="mini-eyebrow"><Icon name="code" size={16} /><TypeText>{t("PARA O PRÓXIMO TIME")}</TypeText></span><h3><TypeText>{t("Mais que uma stack.")}<br /><span className="muted">{t("Um jeito de construir.")}</span></TypeText></h3><a className="text-link" href={`mailto:${profile.email}?subject=${encodeURIComponent(t('Oportunidade em desenvolvimento — Gabriel Telles'))}`}><TypeText>{t("Conversar sobre uma oportunidade")}</TypeText><Icon name="arrow" size={16} /></a></div>
    <div className="professional-points"><article><span className="point-number">01</span><div><h4><TypeText>{t("Da conversa à entrega")}</TypeText></h4><p><TypeText>{t("Sou cofundador da Orpheus, uma parceria de dois desenvolvedores. Participo de todas as etapas dos projetos freelancer, conectando a necessidade do cliente à implementação.")}</TypeText></p></div></article><article><span className="point-number">02</span><div><h4><TypeText>{t("Visão da aplicação inteira")}</TypeText></h4><p><TypeText>{t("Minha base é Node.js com TypeScript, APIs REST e modelagem de dados. Com React e Next.js, também conecto essa lógica à experiência de quem usa.")}</TypeText></p></div></article><article><span className="point-number">03</span><div><h4><TypeText>{t("Prática em problemas diferentes")}</TypeText></h4><p><TypeText>{t("De sites institucionais para energia solar e advocacia a automações de ofertas e controle remoto em Python. Cada projeto exige entender um contexto novo.")}</TypeText></p></div></article></div>
    <div className="professional-facts"><span><i />{t("Interesse em back-end e full stack")}</span><span>{t("Português nativo")}</span><span>{t("Inglês intermediário · B1")}</span></div>
  </Reveal>
})

const milestones: { name: string; date: string; status: string; title: string; place: string; detail: string; icon: IconName; current?: boolean }[] = [
  { name: 'Etec', date: '2023 - 2025', status: 'Concluído', title: 'O primeiro alicerce', place: 'Técnico em Desenvolvimento de Sistemas', detail: 'Etec Prof. José Ignácio Azevedo Filho · Ituverava, SP. Uma formação técnica como ponto de partida para construir aplicações e aprofundar a prática em desenvolvimento.', icon: 'graduation' },
  { name: 'Freelancer', date: 'OUT. 2025 — ATUAL', status: 'Em atividade', title: 'O código encontra problemas reais', place: 'Desenvolvedor freelancer', detail: 'Atuação com APIs REST, modelagem de dados e integração de aplicações web. Projetos como VRJ Energia Solar, Matheus Jorge e o bot de ofertas mostram diferentes contextos dessa prática.', icon: 'terminal' },
  { name: 'UNAERP', date: '2026 - 2029', status: 'Cursando', title: 'Da prática à engenharia', place: 'Engenharia de Software · UNAERP', detail: 'Bacharelado na Universidade de Ribeirão Preto, com conclusão prevista para dezembro de 2029. Continuo aprofundando arquitetura, organização do código e integração de dados.', icon: 'code' },
  { name: 'Orpheus', date: 'ATUALMENTE', status: 'Etapa atual', title: 'Construir junto, assumir a entrega', place: 'Cofundador · Engenheiro de software e desenvolvedor full stack', detail: 'A Orpheus é uma parceria entre dois desenvolvedores para projetos freelancer. Isso me coloca em contato com todas as etapas: entender a demanda, desenvolver a solução e acompanhar sua evolução.', icon: 'team', current: true },
]

export const CareerJourney = memo(function CareerJourney() {
  const { t } = useLanguage()
  return <section className="section container career-journey" id="trajetoria" aria-labelledby="journey-title">
    <div className="section-label"><TypeText>{t('05 / MINHA TRAJETÓRIA')}</TypeText><span className="label-line" /><span className="label-end">{t('DA FORMAÇÃO À PRÁTICA')}</span></div>
    <div className="career-header">
      <h2 id="journey-title"><TypeText>{t('Cada etapa,')}<br /><span className="muted">{t('um novo ponto de partida.')}</span></TypeText></h2>
      <div><p>{t('Do técnico em Ituverava aos projetos freelancer, à graduação e à parceria na Orpheus. Aprender e construir caminham juntos.')}</p><p className="career-parallel">{t('Formação e projetos seguem em paralelo. Cada experiência se soma à próxima.')}</p></div>
    </div>
    <Reveal className="career-map">
      <ol className="career-route" aria-label={t('Meu percurso profissional')}>
        {milestones.map((milestone, index) => <li key={milestone.name} className={`route-stop${milestone.current ? ' route-stop-current' : ''}`}>
          <span className="route-node" aria-hidden="true"><Icon name={milestone.icon} size={23} /><span>{String(index + 1).padStart(2, '0')}</span></span>
          {index < milestones.length - 1 && <span className="route-direction" aria-hidden="true"><Icon name="right" size={18} /></span>}
          <article className="route-card" aria-labelledby={`stage-${index + 1}`}>
            <div className="route-meta"><span>{t(milestone.date)}</span><span className="route-status">{milestone.current && <i aria-hidden="true" />}{t(milestone.status)}</span></div>
            <p className="route-caption">{t(milestone.title)}</p>
            <h3 id={`stage-${index + 1}`}>{milestone.name}</h3>
            <p className="route-role">{t(milestone.place)}</p>
            <details className="route-details"><summary>{t('Explorar esta etapa')}<Icon name="down" size={16} /></summary><p>{t(milestone.detail)}</p></details>
          </article>
        </li>)}
      </ol>
    </Reveal>
    <div className="career-continuation">
      <span className="career-next-icon" aria-hidden="true"><Icon name="spark" size={24} /></span>
      <div><span className="mini-eyebrow">{t('O CAMINHO CONTINUA')}</span><h3>{t('O próximo capítulo pode ser com seu time.')}</h3><p>{t('Arquitetura de software, automação, Docker e integração de dados.')}</p></div>
      <a className="text-link" href={`mailto:${profile.email}?subject=${encodeURIComponent(t('Oportunidade em desenvolvimento - Gabriel Telles'))}`}>{t('Conversar sobre uma oportunidade')}<Icon name="arrow" size={18} /></a>
    </div>
    <a className="text-link career-linkedin" href={profile.linkedin} target="_blank" rel="noreferrer"><Icon name="linkedin" size={17} />{t('Ver trajetória no LinkedIn')}<Icon name="arrow" size={16} /></a>
  </section>
})
