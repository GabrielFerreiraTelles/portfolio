import { memo, useEffect, useState, type CSSProperties } from 'react'
import verified from '../../public/github-profile.json'
import { Icon } from './Icon'
import { TypeText } from './Motion'

type Profile = typeof verified
const colors: Record<string, string> = { JavaScript: '#dcc578', TypeScript: '#91b8e6', PHP: '#b19cd7', Python: '#8fbfbe', CSS: '#c48eba', HTML: '#cb9c81' }

function validProfile(value: unknown): value is Profile {
  if (!value || typeof value !== 'object') return false
  const data = value as Profile
  return data.username === verified.username && Number.isInteger(data.publicRepositories) && data.publicRepositories >= 0 && Number.isInteger(data.analyzedRepositories) && data.analyzedRepositories >= 0 && Number.isInteger(data.repositoriesWithoutLanguage) && data.repositoriesWithoutLanguage >= 0 && typeof data.partial === 'boolean' && Number.isFinite(Date.parse(data.generatedAt))
    && Array.isArray(data.languages) && data.languages.every(item => typeof item.name === 'string' && Number.isInteger(item.repositories) && item.repositories > 0)
    && data.languages.reduce((sum, item) => sum + item.repositories, data.repositoriesWithoutLanguage) === data.analyzedRepositories
}

export const GitHubProfile = memo(function GitHubProfile() {
  const [data, setData] = useState<Profile>(verified)
  const [live, setLive] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 8000)
    void fetch('/api/github-profile', { signal: controller.signal }).then(async response => {
      if (!response.ok) return
      const result: unknown = await response.json()
      if (validProfile(result) && !controller.signal.aborted) { setData(result); setLive(true) }
    }).catch(() => { /* Keep the explicitly dated, verified public record. */ }).finally(() => clearTimeout(timer))
    return () => { controller.abort(); clearTimeout(timer) }
  }, [])
  const date = new Date(data.generatedAt).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })
  return <div className="github-profile-summary">
    <div className="public-repositories"><div><Icon name="github" size={22} /><span><TypeText>CÓDIGO ABERTO PARA EXPLORAR</TypeText></span></div><strong>{data.publicRepositories.toLocaleString('pt-BR')}<span>repositórios públicos</span></strong><small>{live ? 'Sincronizado' : 'Registro verificado'} · {date}</small></div>
    <div className="repository-languages"><div className="language-heading"><h3><TypeText>Diferentes linguagens, diferentes contextos.</TypeText></h3><span>{data.analyzedRepositories} repositórios analisados</span></div><div className="language-distribution" role="img" aria-label={data.languages.map(item => `${item.name}: ${item.repositories} repositórios`).join(', ') + `, sem linguagem identificada: ${data.repositoriesWithoutLanguage}`}>{data.languages.map(item => <span key={item.name} title={`${item.name}: ${item.repositories} repositórios`} style={{ flex: item.repositories, '--language-color': colors[item.name] ?? '#b899f5' } as CSSProperties} />)}{data.repositoriesWithoutLanguage > 0 && <span className="language-unknown" title="Sem linguagem principal identificada" style={{ flex: data.repositoriesWithoutLanguage }} />}</div><ul className="language-legend">{data.languages.map(item => <li key={item.name}><i style={{ background: colors[item.name] ?? '#b899f5' }} />{item.name}<span>{item.repositories}</span></li>)}{data.repositoriesWithoutLanguage > 0 && <li><i className="language-unknown" />Sem classificação<span>{data.repositoriesWithoutLanguage}</span></li>}</ul><p>Contagem pela linguagem principal registrada pelo GitHub. {data.partial ? 'Amostra parcial. ' : ''}Distribuição dos repositórios públicos analisados.</p></div>
  </div>
})
