import { useLanguage } from '../Language'
import type { Project } from '../data'
import { Icon } from './Icon'

export function ProjectVisual({ type }: { type: Project['visual'] }) {
  const { t } = useLanguage()
  return <div className={`project-visual visual-${type}`} aria-hidden="true">
    <div className="visual-grid" />
    {type === 'observer' && <div className="observer-art"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="observer-mark"><Icon name="spark" size={42} /></div><strong>observer<span>.</span></strong><span className="art-subtitle">{t("INTERESSE. DADOS. OPORTUNIDADES.")}</span><div className="signal signal-one">product_view <i /></div><div className="signal signal-two"><i />add_to_cart</div></div>}
    {type === 'solar' && <div className="solar-art"><div className="solar-sun" /><div className="solar-panels"><i /><i /><i /><i /><i /><i /><i /><i /><i /></div><div className="solar-wordmark">VRJ<span>{t('ENERGIA SOLAR')}</span></div><span className="solar-caption">{t("O futuro começa com o sol.")}</span></div>}
    {type === 'neexti' && <div className="neexti-art"><span className="code-bracket bracket-left">{'{'}</span><span className="code-bracket bracket-right">{'}'}</span><span className="art-eyebrow">{t("IDEIAS QUE GANHAM FORMA")}</span><strong>neex<span>TI</span><i>.</i></strong><div className="neexti-line" /><span className="art-subtitle">{t("MOLDANDO O FUTURO DIGITAL")}</span></div>}
    {type === 'bot' && <div className="bot-art"><div className="bot-bubble"><Icon name="terminal" size={30} /><span>{t("Link recebido.")}<br /><strong>{t("Oferta pronta.")}</strong></span><i><Icon name="check" size={15} /></i></div><div className="bot-path"><span /><span /><span /></div><div className="offer-bubble"><span className="offer-icon">ml</span><div><span>MERCADO LIVRE PROMOS</span><strong>{t("Do produto ao grupo.")}</strong></div><Icon name="arrow" size={20} /></div></div>}
    {type === 'legal' && <div className="legal-art"><div className="legal-seal">MJ<span>{t('ADVOCACIA')}</span></div><div className="legal-rule" /><strong>{t("Confiança em")}<br /><em>{t("cada detalhe.")}</em></strong><span className="art-subtitle">{t("PRESENÇA DIGITAL · DIREITO")}</span><div className="legal-arch" /></div>}
    {type === 'remote' && <div className="remote-art"><div className="remote-window"><div className="window-bar"><span><i /><i /><i /></span><small>DevSwap / remote</small><Icon name="code" size={12} /></div><div className="remote-desktop"><div className="desktop-folder"><Icon name="layers" size={22} /><span>{t("arquivos")}</span></div><div className="remote-terminal"><span>{t("~/ conexão")}</span><p><b>→</b> screen.stream()</p><p><b>→</b> mouse & keyboard</p><i /></div><div className="remote-cursor"><svg width="24" height="28" viewBox="0 0 24 28"><path fill="currentColor" d="M2 2v22l6-7 5 10 4-2-5-10h9Z" /></svg><span>{t("Controle remoto")}</span></div></div></div><div className="remote-connection"><span /><i />{t("DOIS DISPOSITIVOS. UMA CONEXÃO.")}</div></div>}
    <span className="visual-caption">{t("ESTUDO VISUAL DO PROJETO")}</span>
  </div>
}
