import { useEffect, useRef, useState } from 'react'
import { profile } from '../data'
import { useLanguage } from '../Language'
import { Icon } from './Icon'

const intents = [
  { id: 'opportunity', label: 'Uma oportunidade', subject: 'Oportunidade em desenvolvimento - Gabriel Telles', description: 'Vamos falar sobre o time, os desafios da vaga e como posso contribuir.' },
  { id: 'project', label: 'Um projeto', subject: 'Vamos construir um projeto - Gabriel Telles', description: 'Me conte a ideia, o momento do projeto e o que você precisa resolver.' },
] as const

export function Contact() {
  const { language, t } = useLanguage()
  const [intent, setIntent] = useState<(typeof intents)[number]['id']>('opportunity')
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const selected = intents.find(item => item.id === intent)!
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copyEmail() {
    try { await navigator.clipboard.writeText(profile.email); setCopyStatus('copied') }
    catch { setCopyStatus('error') }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopyStatus('idle'), 4000)
  }

  return <section className="contact-section contact-redesign" id="contato" aria-labelledby="contact-title">
    <div className="container">
      <div className="section-label"><span>{t('06 / VAMOS CONVERSAR')}</span><span className="label-line" /><span className="label-end">{t('O PRÓXIMO PASSO')}</span></div>
      <div className="contact-layout">
        <div className="contact-copy"><span className="contact-emblem" aria-hidden="true"><Icon name="arrow" size={42} /></span><h2 id="contact-title">{t('Boas ideias começam')}<br /><span className="accent">{t('com uma conversa.')}</span></h2><p>{t('Uma oportunidade no seu time ou um projeto para tirar do papel. Vamos descobrir o que podemos construir juntos.')}</p><div className="contact-availability"><span className="status-dot" />{t('Aberto a projetos freelance e oportunidades em desenvolvimento.')}</div></div>
        <div className="contact-card">
          <span className="mini-eyebrow">{t('O QUE TE TROUXE AQUI?')}</span>
          <div className="contact-intents" role="group" aria-label={t('Motivo do contato')}>{intents.map(item => <button key={item.id} type="button" aria-pressed={intent === item.id} aria-controls="contact-intent-detail" onClick={() => setIntent(item.id)}><Icon name={item.id === 'project' ? 'code' : 'team'} size={18} />{t(item.label)}</button>)}</div>
          <p className="contact-intent-detail" id="contact-intent-detail" aria-live="polite">{t(selected.description)}</p>
          <a className="button button-primary contact-send" href={`mailto:${profile.email}?subject=${encodeURIComponent(t(selected.subject))}`}><Icon name="mail" size={19} />{t('Me envie um e-mail')}<Icon name="arrow" size={19} /></a>
          <div className="contact-address"><a href={`mailto:${profile.email}`}>{profile.email}</a><button className="icon-button" type="button" onClick={copyEmail} aria-label={t('Copiar endereço de e-mail')}><Icon name={copyStatus === 'copied' ? 'check' : 'copy'} size={18} /></button></div>
          <p className="contact-copy-feedback" role="status">{copyStatus === 'copied' ? t('E-mail copiado!') : copyStatus === 'error' ? t('Selecione o endereço de e-mail para copiar.') : ''}</p>
          <div className="contact-alternatives"><a className="text-link" href={profile.linkedin} target="_blank" rel="noreferrer"><Icon name="linkedin" size={18} />LinkedIn<Icon name="arrow" size={16} /></a><a className="text-link" href={language === 'en' ? profile.resumeEnglish : profile.resume} download={language === 'en' ? 'Gabriel_Ferreira_Telles_Resume.pdf' : 'Gabriel_Ferreira_Telles_Curriculo.pdf'} type="application/pdf"><Icon name="download" size={18} />{t('Baixar currículo')}<span className="resume-format">PDF</span></a></div>
        </div>
      </div>
    </div>
  </section>
}
