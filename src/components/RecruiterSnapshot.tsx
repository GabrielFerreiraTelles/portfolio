import { useState } from 'react'
import { useLanguage } from '../Language'
import { profile, projects, type Project } from '../data'
import { Icon, type IconName } from './Icon'
import { PortfolioEvidence } from './PortfolioEvidence'
import { ProjectVisual } from './ProjectVisual'

const paths: { id: string; label: string; icon: IconName; contribution: string; projectId: string }[] = [
  { id: 'backend', label: 'Back-end & integrações', icon: 'database', contribution: 'Conecto APIs, dados e interfaces. No Observer, exploro como diferentes fontes de eventos podem alimentar um mesmo painel com contratos consistentes.', projectId: 'observer' },
  { id: 'automation', label: 'Automação', icon: 'terminal', contribution: 'Transformo etapas manuais em fluxos de software. No bot de ofertas, conecto a leitura de anúncios à preparação de mensagens e ao envio pelo WhatsApp.', projectId: 'bot' },
  { id: 'web', label: 'Aplicações web', icon: 'layout', contribution: 'Traduzo necessidades de negócio em interfaces e funcionalidades. Na VRJ Energia Solar, isso aparece na apresentação dos serviços, na simulação e no caminho até o contato.', projectId: 'vrj' },
]

export function RecruiterSnapshot({ onSelect }: { onSelect: (project: Project, trigger: HTMLButtonElement) => void }) {
  const { language, t } = useLanguage()
  const [selected, setSelected] = useState(paths[0].id)
  const path = paths.find(item => item.id === selected)!
  const project = projects.find(item => item.id === path.projectId)!
  const subject = t('Oportunidade em {area} - Gabriel Telles', { area: t(path.label) })

  return <section className="container recruiter-section" id="perfil" aria-labelledby="recruiter-title">
    <div className="recruiter-card">
      <div className="recruiter-intro">
        <span className="mini-eyebrow">{t('PARA QUEM ESTÁ CONTRATANDO')}</span>
        <h2 id="recruiter-title">{t('Meu perfil em')}<br /><span className="accent">{t('30 segundos.')}</span></h2>
        <p>{t('Full stack com foco em back-end. Experiência freelancer, formação técnica e participação em todas as etapas dos projetos na Orpheus.')}</p>
        <ul className="recruiter-skills" aria-label={t('Tecnologias principais')}><li>Node.js · TypeScript</li><li>{t('APIs REST')} · React · Next.js</li></ul>
        <a className="text-link" href={language === 'en' ? profile.resumeEnglish : profile.resume} download={language === 'en' ? 'Gabriel_Ferreira_Telles_Resume.pdf' : 'Gabriel_Ferreira_Telles_Curriculo.pdf'} type="application/pdf"><Icon name="download" size={18} />{t('Baixar currículo')}<span className="resume-format">PDF</span></a>
      </div>
      <div className="recruiter-evidence">
        <div className="recruiter-options" role="group" aria-label={t('Explore meu perfil por área')}>
          {paths.map((item, index) => <button key={item.id} type="button" aria-pressed={selected === item.id} aria-controls="recruiter-detail" onClick={() => setSelected(item.id)}><span className="recruiter-option-number">0{index + 1}</span><Icon name={item.icon} size={19} /><span>{t(item.label)}</span><Icon name="right" size={17} /></button>)}
        </div>
        <div id="recruiter-detail" className="recruiter-detail" aria-live="polite" aria-atomic="true">
          <div className="recruiter-project-visual"><ProjectVisual type={project.visual} /></div>
          <div className="recruiter-detail-copy">
            <span className="mini-eyebrow">{t('VEJA NA PRÁTICA')} / {project.number}</span>
            <h3>{t(project.name)}</h3>
            {project.status && <span className="recruiter-project-status">{t(project.status)}</span>}
            <p>{t(path.contribution)}</p>
            <div className="recruiter-project-tags">{project.tags.map(tag => <span key={tag}>{t(tag)}</span>)}</div>
            <div className="recruiter-proof">
              <button className="button button-primary" type="button" onClick={event => onSelect(project, event.currentTarget)}>{t('Ver projeto')}<Icon name="arrow" size={17} /></button>
              {project.repo && <a className="text-link recruiter-source" href={project.repo} target="_blank" rel="noreferrer"><Icon name="github" size={17} />{t('Ver código')}<Icon name="arrow" size={16} /></a>}
            </div>
          </div>
        </div>
        <div className="recruiter-connect">
        <a className="recruiter-contact text-link" href={`mailto:${profile.email}?subject=${encodeURIComponent(subject)}`}><Icon name="mail" size={18} />{t('Conversar sobre uma vaga')}<Icon name="arrow" size={17} /></a>
        <a className="text-link recruiter-linkedin" href={profile.linkedin} target="_blank" rel="noreferrer"><Icon name="linkedin" size={17} />{t('Conectar no LinkedIn')}<Icon name="arrow" size={16} /></a>
        </div>
      </div>
    </div>
    <PortfolioEvidence />
  </section>
}
