import { useLanguage } from '../Language'
import { memo } from 'react'
import { profile } from '../data'
import { Icon } from './Icon'
import { Reveal, TypeText } from './Motion'

export const ProfessionalProfile = memo(function ProfessionalProfile() {
  const { t } = useLanguage()
  return <Reveal className="professional-profile" >
    <div className="professional-heading"><span className="mini-eyebrow"><Icon name="code" size={16} /><TypeText>{t("PARA O PRÓXIMO TIME")}</TypeText></span><h3><TypeText>{t("Mais que uma stack.")}<br /><span className="muted">{t("Um jeito de construir.")}</span></TypeText></h3><a className="text-link" href={`mailto:${profile.email}?subject=${encodeURIComponent(t('Oportunidade em desenvolvimento — Gabriel Telles'))}`}><TypeText>{t("Conversar sobre uma oportunidade")}</TypeText><Icon name="arrow" size={16} /></a></div>
    <div className="professional-points"><article><span className="point-number">01</span><div><h4><TypeText>{t("Da conversa à entrega")}</TypeText></h4><p><TypeText>{t("Sou cofundador da Orpheus, uma parceria de dois desenvolvedores. Participo de todas as etapas dos projetos freelancer, conectando a necessidade do cliente à implementação.")}</TypeText></p></div></article><article><span className="point-number">02</span><div><h4><TypeText>{t("Visão da aplicação inteira")}</TypeText></h4><p><TypeText>{t("Minha base é Node.js com TypeScript, APIs REST e modelagem de dados. Com React e Next.js, também conecto essa lógica à experiência de quem usa.")}</TypeText></p></div></article><article><span className="point-number">03</span><div><h4><TypeText>{t("Prática em problemas diferentes")}</TypeText></h4><p><TypeText>{t("De sites institucionais para energia solar e advocacia a automações de ofertas e controle remoto em Python. Cada projeto exige entender um contexto novo.")}</TypeText></p></div></article></div>
    <div className="professional-facts"><span><i />{t("Interesse em back-end e full stack")}</span><span>{t("Português nativo")}</span><span>{t("Inglês intermediário · B1")}</span></div>
  </Reveal>
})

const milestones = [
  { date: '2023 — 2025', status: 'Concluído', title: 'O primeiro alicerce', place: 'Técnico em Desenvolvimento de Sistemas', detail: 'Etec Prof. José Ignácio Azevedo Filho · Ituverava, SP. Uma formação técnica como ponto de partida para construir aplicações e aprofundar a prática em desenvolvimento.' },
  { date: 'OUT. 2025 — ATUAL', status: 'Em atividade', title: 'O código encontra problemas reais', place: 'Desenvolvedor freelancer', detail: 'Atuação com APIs REST, modelagem de dados e integração de aplicações web. Projetos como VRJ Energia Solar, Matheus Jorge e o bot de ofertas mostram diferentes contextos dessa prática.' },
  { date: '2026 — 2029', status: 'Cursando', title: 'Da prática à engenharia', place: 'Engenharia de Software · UNAERP', detail: 'Bacharelado na Universidade de Ribeirão Preto, com conclusão prevista para dezembro de 2029. Continuo aprofundando arquitetura, organização do código e integração de dados.' },
  { date: 'ATUALMENTE', status: 'Orpheus', title: 'Construir junto, assumir a entrega', place: 'Cofundador · Engenheiro de software e desenvolvedor full stack', detail: 'A Orpheus é uma parceria entre dois desenvolvedores para projetos freelancer. Isso me coloca em contato com todas as etapas: entender a demanda, desenvolver a solução e acompanhar sua evolução.' },
]

export const CareerJourney = memo(function CareerJourney() {
  const { t } = useLanguage()
  return <section className="section container journey-section" id="trajetoria" aria-labelledby="journey-title"><div className="journey-heading"><div className="section-label"><TypeText>{t("05 / MINHA TRAJETÓRIA")}</TypeText></div><h2 id="journey-title"><TypeText>{t("Uma base técnica.")}<br /><span className="muted">{t("Uma história em construção.")}</span></TypeText></h2><p><TypeText>{t("Do técnico em Ituverava aos projetos freelancer, à graduação e à parceria na Orpheus. Aprender e construir caminham juntos.")}</TypeText></p><div className="journey-note"><Icon name="layers" size={22} /><div><span>{t("O QUE ESTOU APROFUNDANDO")}</span><p><TypeText>{t("Arquitetura de software, automação, Docker e integração de dados.")}</TypeText></p></div></div><a className="text-link" href={profile.linkedin} target="_blank" rel="noreferrer"><TypeText>{t("Ver trajetória no LinkedIn")}</TypeText><Icon name="arrow" size={16} /></a></div><Reveal className="timeline">{milestones.map(milestone => <article key={milestone.title}><span className="timeline-dot" /><div className="timeline-meta"><span>{t(milestone.date)}</span><span className="timeline-status">{t(milestone.status)}</span></div><h3><TypeText>{t(milestone.title)}</TypeText></h3><p><TypeText>{t(milestone.place)}</TypeText></p><small><TypeText>{t(milestone.detail)}</TypeText></small></article>)}</Reveal></section>
})
