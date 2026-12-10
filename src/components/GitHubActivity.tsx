import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from './Icon'
import { Reveal, TypeText } from './Motion'
import { GitHubProfile } from './GitHubProfile'

type Day = { date: string; count: number; level?: number; repositories: string[] }
type Activity = { username: string; generatedAt: string; from: string; to: string; timeZone: string; scope: string; partial: boolean; total: number; reportedTotal: number; repositoryCount: number | null; sourceUrl: string; days: Day[] }
type Dashboard = { schemaVersion: 2; username: string; contributions: Activity; publicCommits: Activity; contributionSync: { mode: string; reason: string | null }; publicCommitSync: { mode: string } }
const dateFormatters = new Map<string, Intl.DateTimeFormat>()
const dateLabels = new Map<string, string>()
function dateLabel(date: string, options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' }) {
  const key = JSON.stringify(options)
  const cacheKey = `${date}:${key}`
  const cached = dateLabels.get(cacheKey)
  if (cached) return cached
  let formatter = dateFormatters.get(key)
  if (!formatter) { formatter = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', ...options }); dateFormatters.set(key, formatter) }
  const label = formatter.format(new Date(`${date}T12:00:00Z`))
  dateLabels.set(cacheKey, label)
  return label
}
const number = (value: number) => value.toLocaleString('pt-BR')
const level = (value: number, max: number) => !value ? 0 : Math.max(1, Math.ceil(value / Math.max(max, 1) * 4))

function validActivity(value: unknown, scope = 'public-default-branch'): value is Activity {
  if (!value || typeof value !== 'object') return false
  const data = value as Activity
  return data.username === 'GabrielFerreiraTelles' && data.scope === scope && typeof data.partial === 'boolean' && Number.isFinite(data.total)
    && typeof data.generatedAt === 'string' && Number.isFinite(Date.parse(data.generatedAt)) && /^\d{4}-\d{2}-\d{2}$/.test(data.from) && /^\d{4}-\d{2}-\d{2}$/.test(data.to)
    && Array.isArray(data.days) && data.days.length > 0 && data.days.length <= 371 && data.days.every(day => /^\d{4}-\d{2}-\d{2}$/.test(day.date) && Number.isInteger(day.count) && day.count >= 0 && Array.isArray(day.repositories) && day.repositories.every(repo => typeof repo === 'string'))
    && data.days.reduce((sum, day) => sum + day.count, 0) === data.total && new Set(data.days.map(day => day.date)).size === data.days.length
}

function validDashboard(value: unknown): value is Dashboard {
  if (!value || typeof value !== 'object') return false
  const result = value as Dashboard
  return result.schemaVersion === 2 && result.username === 'GabrielFerreiraTelles' && validActivity(result.contributions, 'profile-contributions') && validActivity(result.publicCommits) && ['authenticated-live', 'verified-snapshot'].includes(result.contributionSync?.mode) && ['live', 'snapshot'].includes(result.publicCommitSync?.mode)
}

export const GitHubActivity = memo(GitHubActivityContent)

function GitHubActivityContent() {
  const [payload, setPayload] = useState<Dashboard | null>(null)
  const [metric, setMetric] = useState<'contributions' | 'publicCommits'>('contributions')
  const [loading, setLoading] = useState(true)
  const [retry, setRetry] = useState(0)
  const [range, setRange] = useState(365)
  const [selected, setSelected] = useState<string | null>(null)
  const [focusDate, setFocusDate] = useState<string | null>(null)
  const [includeEmpty, setIncludeEmpty] = useState(false)
  const [page, setPage] = useState(0)
  const scrollRef = useRef<HTMLDivElement>(null)
  const data = payload?.[metric] ?? null
  const source = !payload ? 'error' : metric === 'contributions' ? payload.contributionSync.mode === 'authenticated-live' ? 'live' : 'snapshot' : payload.publicCommitSync.mode
  const countLabel = (count: number) => metric === 'contributions' ? count === 1 ? 'contribuição' : 'contribuições' : count === 1 ? 'commit público' : 'commits públicos'

  useEffect(() => {
    let disposed = false
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 9000)
    setLoading(true)
    async function read(url: string, signal?: AbortSignal) {
      const response = await fetch(url, { signal })
      if (!response.ok) throw new Error('Activity unavailable')
      const result: unknown = await response.json()
      if (!validDashboard(result)) throw new Error('Invalid activity data')
      return result
    }
    async function load() {
      try {
        const result = await read('/api/github-activity', controller.signal)
        if (!disposed) { setPayload(result) }
      } catch {
        if (disposed) return
        try {
          const result = await read('/github-activity.json', AbortSignal.timeout(6000))
          if (!disposed) { setPayload({ ...result, contributionSync: { mode: 'verified-snapshot', reason: 'api-unavailable' }, publicCommitSync: { mode: 'snapshot' } }) }
        } catch { if (!disposed) { setPayload(null) } }
      } finally { clearTimeout(timer); if (!disposed) setLoading(false) }
    }
    void load()
    return () => { disposed = true; controller.abort(); clearTimeout(timer) }
  }, [retry])

  const days = useMemo(() => data ? range === 365 ? data.days : data.days.slice(-range) : [], [data, range])
  const stats = useMemo(() => {
    let streak = 0, longest = 0
    for (const day of days) { streak = day.count ? streak + 1 : 0; longest = Math.max(longest, streak) }
    return { total: days.reduce((sum, day) => sum + day.count, 0), active: days.filter(day => day.count).length, longest, peak: Math.max(0, ...days.map(day => day.count)) }
  }, [days])
  const rows = days.filter(day => selected ? day.date === selected : includeEmpty || day.count > 0).reverse()
  const pages = Math.max(1, Math.ceil(rows.length / 7))
  const currentPage = Math.min(page, pages - 1)
  const cells: (Day | null)[] = [...Array<null>(days.length ? new Date(`${days[0].date}T12:00:00Z`).getUTCDay() : 0).fill(null), ...days]
  const columns = Math.ceil(cells.length / 7)
  while (cells.length % 7) cells.push(null)
  const months = Array.from({ length: columns }, (_, index) => {
    const day = cells.slice(index * 7, index * 7 + 7).find(item => item && (index === 0 || item.date.endsWith('-01')))
    return day ? dateLabel(day.date, { month: 'short' }).replace('.', '') : ''
  })

  useEffect(() => {
    const element = scrollRef.current
    if (!element) return
    const latest = () => { element.scrollLeft = element.scrollWidth }
    latest()
    const observer = new ResizeObserver(latest)
    observer.observe(element)
    return () => observer.disconnect()
  }, [data, range])

  return <section className="section container activity-section" id="atividade" aria-labelledby="activity-title">
    <div className="section-label"><TypeText>03 / ATIVIDADE NO GITHUB</TypeText><span className="label-line" /><span className="label-end">CADA CONTRIBUIÇÃO, UM PASSO</span></div>
    <div className="section-heading"><h2 id="activity-title"><TypeText>Construir é um hábito.<br /><span className="muted">O código conta a história.</span></TypeText></h2><p><TypeText>Os dias, as entregas e a constância.<br />Meu calendário de contribuições, em detalhes.</TypeText></p></div>
    <GitHubProfile /><div className="activity-view-tabs" role="group" aria-label="Tipo de atividade">{[{ id: 'contributions' as const, label: 'Contribuições do perfil' }, { id: 'publicCommits' as const, label: 'Commits públicos detalhados' }].map(item => <button key={item.id} aria-pressed={metric === item.id} onClick={() => { setMetric(item.id); setSelected(null); setFocusDate(null); setPage(0) }}>{item.label}</button>)}</div><Reveal className="activity-panel">
      <div className="activity-toolbar"><div className="github-identity"><Icon name="github" size={22} /><span>GabrielFerreiraTelles<small><i className={source === 'live' && !loading ? 'live-dot' : ''} />{loading ? 'Atualizando atividade…' : source === 'live' ? metric === 'contributions' ? 'Calendário completo sincronizado' : 'Commits públicos sincronizados' : source === 'snapshot' ? metric === 'contributions' ? 'Calendário completo verificado' : 'Último registro público verificado' : 'Dados indisponíveis'}</small></span></div><div className="period-tabs" role="group" aria-label="Período da atividade">{[30, 90, 365].map(value => <button key={value} aria-pressed={range === value} onClick={() => { setRange(value); setSelected(null); setFocusDate(null); setPage(0) }}>{value === 365 ? '12 meses' : `${value} dias`}</button>)}</div></div>
      {loading && !data ? <div className="activity-loading" role="status"><span className="loading-line" /><TypeText>Buscando a atividade no GitHub…</TypeText></div> : !data ? <div className="activity-unavailable" role="status"><Icon name="github" size={32} /><h3>Os dados não carregaram desta vez.</h3><p>Você ainda pode consultar a atividade no meu perfil.</p><button className="button button-secondary" onClick={() => setRetry(value => value + 1)}>Tentar novamente <Icon name="right" size={16} /></button></div> : <>
        <div className="activity-stats">{[{ value: stats.total, label: metric === 'contributions' ? 'contribuições no período' : 'commits públicos no período', icon: 'code' as const }, { value: stats.active, label: metric === 'contributions' ? 'dias com contribuições' : 'dias com commits públicos', icon: 'calendar' as const }, { value: stats.longest, label: 'dias na maior sequência', icon: 'layers' as const }, { value: stats.peak, label: metric === 'contributions' ? 'contribuições no dia mais ativo' : 'commits no dia mais ativo', icon: 'spark' as const }].map(stat => <div key={stat.label}><span><Icon name={stat.icon} size={17} /><TypeText>{stat.label}</TypeText></span><strong>{data.partial ? '≥ ' : ''}{number(stat.value)}</strong></div>)}</div>
        <div className="calendar-header"><span>{dateLabel(days[0].date)} <span className="muted">—</span> {dateLabel(days[days.length - 1].date)}</span><span className="calendar-instruction">Selecione um dia para ver os detalhes</span></div>
        <div className="heatmap-layout"><div className="weekday-labels" aria-hidden="true"><span>Seg</span><span>Qua</span><span>Sex</span></div><div className="heatmap-scroll" ref={scrollRef}><div className="heatmap-inner" style={{ minWidth: `${columns * 28}px` }}><div className="heatmap-months" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>{months.map((month, index) => <span key={index}>{month}</span>)}</div><div className="heatmap" role="group" aria-label={metric === 'contributions' ? 'Calendário de contribuições por dia' : 'Calendário de commits públicos por dia'} style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>{cells.map((day, index) => day ? <button key={day.date} className={`heat-cell level-${day.level ?? level(day.count, stats.peak)} ${selected === day.date ? 'cell-selected' : ''}`} data-date={day.date} tabIndex={(focusDate ?? days[days.length - 1].date) === day.date ? 0 : -1} aria-label={`${dateLabel(day.date)}: ${day.count} ${countLabel(day.count)}${data.partial ? ' nos dados carregados' : ''}`} aria-pressed={selected === day.date} title={`${dateLabel(day.date)} · ${day.count} ${countLabel(day.count)}`} onFocus={() => setFocusDate(day.date)} onClick={() => { setSelected(selected === day.date ? null : day.date); setPage(0) }} onKeyDown={event => {
          const movement: Record<string, number> = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1, Home: -days.length, End: days.length }
          if (!(event.key in movement)) return
          event.preventDefault()
          const destination = days[Math.max(0, Math.min(days.length - 1, days.findIndex(item => item.date === day.date) + movement[event.key]))]
          setFocusDate(destination.date)
          scrollRef.current?.querySelector<HTMLButtonElement>(`[data-date="${destination.date}"]`)?.focus()
        }} /> : <span className="heat-cell heat-empty" key={`empty-${index}`} />)}</div></div></div></div>
        <div className="calendar-footer"><span><span className="small-purple-dot" />{stats.active} dias com atividade no período</span><div className="heatmap-legend" aria-label="Escala de intensidade da atividade"><span>Menos</span>{[0, 1, 2, 3, 4].map(value => <i key={value} className={`level-${value}`} />)}<span>Mais</span></div></div>
        <div className="daily-header"><h3><TypeText>Dia a dia</TypeText><span>{selected ? '01' : rows.length.toString().padStart(2, '0')}</span></h3>{selected ? <button className="text-link" onClick={() => { setSelected(null); setPage(0) }}>Limpar seleção <Icon name="close" size={14} /></button> : <label className="empty-days-toggle"><input type="checkbox" checked={includeEmpty} onChange={event => { setIncludeEmpty(event.target.checked); setPage(0) }} /> Incluir dias sem atividade</label>}</div>
        <p className="table-scroll-hint">Deslize para ver todas as colunas <Icon name="right" size={15} /></p><div className="daily-table-wrap" role="region" aria-label="Atividade por dia, role para ver todas as colunas" tabIndex={0}><table className="daily-table"><caption className="sr-only">{metric === 'contributions' ? 'Contribuições por dia, conforme o calendário do GitHub' : 'Commits públicos por dia, datas no fuso de São Paulo'}</caption><thead><tr><th scope="col">Data</th><th scope="col">{metric === 'contributions' ? 'Contribuições' : 'Commits'}</th><th scope="col">{metric === 'contributions' ? 'Detalhes' : 'Repositórios'}</th><th scope="col">Atividade</th></tr></thead><tbody>{rows.slice(currentPage * 7, currentPage * 7 + 7).map(day => <tr key={day.date}><th scope="row">{dateLabel(day.date, { day: '2-digit', month: 'short', year: 'numeric' })}<small>{dateLabel(day.date, { weekday: 'long' })}</small></th><td><span className={`commit-count ${day.count ? 'has-commits' : ''}`}>{day.count}</span></td><td>{metric === 'contributions' ? <a href={`https://github.com/GabrielFerreiraTelles?tab=overview&from=${day.date}&to=${day.date}`} target="_blank" rel="noreferrer">Ver no GitHub ↗</a> : day.repositories.length ? day.repositories.map(repo => <a key={repo} href={`https://github.com/GabrielFerreiraTelles/${encodeURIComponent(repo)}`} target="_blank" rel="noreferrer">{repo}</a>) : <span className="muted">—</span>}</td><td><div className="activity-bar"><span style={{ width: `${day.count / Math.max(stats.peak, 1) * 100}%` }} /></div></td></tr>)}</tbody></table>{!rows.length && <p className="no-commits">{metric === 'contributions' ? 'Nenhuma contribuição registrada neste período.' : 'Nenhum commit público encontrado neste período.'}</p>}</div>
        <div className="table-pagination"><span>{rows.length ? currentPage * 7 + 1 : 0}–{Math.min((currentPage + 1) * 7, rows.length)} de {rows.length} dias</span><div><button className="round-button" aria-label="Dias mais recentes" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}><Icon name="left" size={16} /></button><span aria-live="polite">{currentPage + 1} / {pages}</span><button className="round-button" aria-label="Dias anteriores" disabled={currentPage + 1 >= pages} onClick={() => setPage(currentPage + 1)}><Icon name="right" size={16} /></button></div></div>
        <div className={`activity-data-note ${data.partial ? 'partial-note' : ''}`}><span>{data.partial ? 'Dados parciais: os números representam apenas os registros carregados. ' : ''}{source === 'snapshot' ? metric === 'contributions' ? 'Registro completo verificado. ' : 'Exibindo o registro público salvo. ' : ''}Atualizado em {new Date(data.generatedAt).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' })}.</span><button onClick={() => setRetry(value => value + 1)} disabled={loading}>Atualizar <Icon name="right" size={13} /></button></div>
      </>}
    </Reveal>
    <div className="activity-source"><p>{metric === 'contributions' ? <>Calendário oficial do perfil: commits, pull requests, issues e outras contribuições. Inclui a atividade privada e em organizações.<br />Atividade privada apresentada em números agregados. Datas conforme o calendário do GitHub.</> : <>Commits públicos na branch padrão. Esta visão detalha um recorte da atividade do perfil.<br />Datas no fuso de São Paulo. A indexação da busca do GitHub pode levar algum tempo.</>}</p><a className="text-link" href={data?.sourceUrl ?? 'https://github.com/GabrielFerreiraTelles'} target="_blank" rel="noreferrer">Conferir no GitHub <Icon name="arrow" size={15} /></a></div>
  </section>
}
