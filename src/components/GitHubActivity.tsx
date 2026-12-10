import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from './Icon'
import { Reveal, TypeText } from './Motion'
import { GitHubProfile } from './GitHubProfile'

type Day = { date: string; count: number; repositories: string[] }
type Activity = { username: string; generatedAt: string; from: string; to: string; timeZone: string; scope: string; partial: boolean; total: number; reportedTotal: number; repositoryCount: number; sourceUrl: string; days: Day[] }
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

function validActivity(value: unknown): value is Activity {
  if (!value || typeof value !== 'object') return false
  const data = value as Activity
  return data.username === 'GabrielFerreiraTelles' && data.scope === 'public-default-branch' && typeof data.partial === 'boolean' && Number.isFinite(data.total)
    && typeof data.generatedAt === 'string' && Number.isFinite(Date.parse(data.generatedAt)) && /^\d{4}-\d{2}-\d{2}$/.test(data.from) && /^\d{4}-\d{2}-\d{2}$/.test(data.to)
    && Array.isArray(data.days) && data.days.length > 0 && data.days.length <= 366 && data.days.every(day => /^\d{4}-\d{2}-\d{2}$/.test(day.date) && Number.isInteger(day.count) && day.count >= 0 && Array.isArray(day.repositories) && day.repositories.every(repo => typeof repo === 'string'))
}

export const GitHubActivity = memo(GitHubActivityContent)

function GitHubActivityContent() {
  const [data, setData] = useState<Activity | null>(null)
  const [source, setSource] = useState<'live' | 'snapshot' | 'error'>('live')
  const [loading, setLoading] = useState(true)
  const [retry, setRetry] = useState(0)
  const [range, setRange] = useState(365)
  const [selected, setSelected] = useState<string | null>(null)
  const [focusDate, setFocusDate] = useState<string | null>(null)
  const [includeEmpty, setIncludeEmpty] = useState(false)
  const [page, setPage] = useState(0)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let disposed = false
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 9000)
    setLoading(true)
    async function read(url: string, signal?: AbortSignal) {
      const response = await fetch(url, { signal })
      if (!response.ok) throw new Error('Activity unavailable')
      const result: unknown = await response.json()
      if (!validActivity(result)) throw new Error('Invalid activity data')
      return result
    }
    async function load() {
      try {
        const result = await read('/api/github-activity', controller.signal)
        if (!disposed) { setData(result); setSource('live') }
      } catch {
        if (disposed) return
        try {
          const result = await read('/github-activity.json', AbortSignal.timeout(6000))
          if (!disposed) { setData(result); setSource('snapshot') }
        } catch { if (!disposed) { setData(null); setSource('error') } }
      } finally { clearTimeout(timer); if (!disposed) setLoading(false) }
    }
    void load()
    return () => { disposed = true; controller.abort(); clearTimeout(timer) }
  }, [retry])

  const days = useMemo(() => data?.days.slice(-range) ?? [], [data, range])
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
    <div className="section-label"><TypeText>03 / ATIVIDADE NO GITHUB</TypeText><span className="label-line" /><span className="label-end">CADA COMMIT, UM PASSO</span></div>
    <div className="section-heading"><h2 id="activity-title"><TypeText>Construir é um hábito.<br /><span className="muted">O código conta a história.</span></TypeText></h2><p><TypeText>Os dias, as entregas e a constância.<br />Minha atividade pública, em detalhes.</TypeText></p></div>
    <GitHubProfile /><Reveal className="activity-panel">
      <div className="activity-toolbar"><div className="github-identity"><Icon name="github" size={22} /><span>GabrielFerreiraTelles<small><i className={source === 'live' && !loading ? 'live-dot' : ''} />{loading ? 'Atualizando atividade…' : source === 'live' ? 'Sincronizado com o GitHub' : source === 'snapshot' ? 'Último registro verificado' : 'Dados indisponíveis'}</small></span></div><div className="period-tabs" role="group" aria-label="Período da atividade">{[30, 90, 365].map(value => <button key={value} aria-pressed={range === value} onClick={() => { setRange(value); setSelected(null); setFocusDate(null); setPage(0) }}>{value === 365 ? '12 meses' : `${value} dias`}</button>)}</div></div>
      {loading && !data ? <div className="activity-loading" role="status"><span className="loading-line" /><TypeText>Buscando os commits no GitHub…</TypeText></div> : !data ? <div className="activity-unavailable" role="status"><Icon name="github" size={32} /><h3>Os dados não carregaram desta vez.</h3><p>Você ainda pode consultar a atividade no meu perfil.</p><button className="button button-secondary" onClick={() => setRetry(value => value + 1)}>Tentar novamente <Icon name="right" size={16} /></button></div> : <>
        <div className="activity-stats">{[{ value: stats.total, label: 'commits no período', icon: 'code' as const }, { value: stats.active, label: 'dias com commits', icon: 'calendar' as const }, { value: stats.longest, label: 'dias na maior sequência', icon: 'layers' as const }, { value: stats.peak, label: 'commits no dia mais ativo', icon: 'spark' as const }].map(stat => <div key={stat.label}><span><Icon name={stat.icon} size={17} /><TypeText>{stat.label}</TypeText></span><strong>{data.partial ? '≥ ' : ''}{number(stat.value)}</strong></div>)}</div>
        <div className="calendar-header"><span>{dateLabel(days[0].date)} <span className="muted">—</span> {dateLabel(days[days.length - 1].date)}</span><span className="calendar-instruction">Selecione um dia para ver os detalhes</span></div>
        <div className="heatmap-layout"><div className="weekday-labels" aria-hidden="true"><span>Seg</span><span>Qua</span><span>Sex</span></div><div className="heatmap-scroll" ref={scrollRef}><div className="heatmap-inner" style={{ minWidth: `${columns * 17}px` }}><div className="heatmap-months" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>{months.map((month, index) => <span key={index}>{month}</span>)}</div><div className="heatmap" role="group" aria-label="Calendário de commits por dia" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>{cells.map((day, index) => day ? <button key={day.date} className={`heat-cell level-${level(day.count, stats.peak)} ${selected === day.date ? 'cell-selected' : ''}`} data-date={day.date} tabIndex={(focusDate ?? days[days.length - 1].date) === day.date ? 0 : -1} aria-label={`${dateLabel(day.date)}: ${day.count} commits${data.partial ? ' nos dados carregados' : ''}`} aria-pressed={selected === day.date} title={`${dateLabel(day.date)} · ${day.count} commits`} onFocus={() => setFocusDate(day.date)} onClick={() => { setSelected(selected === day.date ? null : day.date); setPage(0) }} onKeyDown={event => {
          const movement: Record<string, number> = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1, Home: -days.length, End: days.length }
          if (!(event.key in movement)) return
          event.preventDefault()
          const destination = days[Math.max(0, Math.min(days.length - 1, days.findIndex(item => item.date === day.date) + movement[event.key]))]
          setFocusDate(destination.date)
          scrollRef.current?.querySelector<HTMLButtonElement>(`[data-date="${destination.date}"]`)?.focus()
        }} /> : <span className="heat-cell heat-empty" key={`empty-${index}`} />)}</div></div></div></div>
        <div className="calendar-footer"><span><span className="small-purple-dot" />{stats.active} dias de código no período</span><div className="heatmap-legend" aria-label="Escala de intensidade dos commits"><span>Menos</span>{[0, 1, 2, 3, 4].map(value => <i key={value} className={`level-${value}`} />)}<span>Mais</span></div></div>
        <div className="daily-header"><h3><TypeText>Dia a dia</TypeText><span>{selected ? '01' : rows.length.toString().padStart(2, '0')}</span></h3>{selected ? <button className="text-link" onClick={() => { setSelected(null); setPage(0) }}>Limpar seleção <Icon name="close" size={14} /></button> : <label className="empty-days-toggle"><input type="checkbox" checked={includeEmpty} onChange={event => { setIncludeEmpty(event.target.checked); setPage(0) }} /> Incluir dias sem commits</label>}</div>
        <div className="daily-table-wrap"><table className="daily-table"><caption className="sr-only">Commits por dia, datas no fuso de São Paulo</caption><thead><tr><th scope="col">Data</th><th scope="col">Commits</th><th scope="col">Repositórios</th><th scope="col">Atividade</th></tr></thead><tbody>{rows.slice(currentPage * 7, currentPage * 7 + 7).map(day => <tr key={day.date}><th scope="row">{dateLabel(day.date, { day: '2-digit', month: 'short', year: 'numeric' })}<small>{dateLabel(day.date, { weekday: 'long' })}</small></th><td><span className={`commit-count ${day.count ? 'has-commits' : ''}`}>{day.count}</span></td><td>{day.repositories.length ? day.repositories.map(repo => <a key={repo} href={`https://github.com/GabrielFerreiraTelles/${encodeURIComponent(repo)}`} target="_blank" rel="noreferrer">{repo}</a>) : <span className="muted">—</span>}</td><td><div className="activity-bar"><span style={{ width: `${day.count / Math.max(stats.peak, 1) * 100}%` }} /></div></td></tr>)}</tbody></table>{!rows.length && <p className="no-commits">Nenhum commit público encontrado neste período.</p>}</div>
        <div className="table-pagination"><span>{rows.length ? currentPage * 7 + 1 : 0}–{Math.min((currentPage + 1) * 7, rows.length)} de {rows.length} dias</span><div><button className="round-button" aria-label="Dias mais recentes" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}><Icon name="left" size={16} /></button><span aria-live="polite">{currentPage + 1} / {pages}</span><button className="round-button" aria-label="Dias anteriores" disabled={currentPage + 1 >= pages} onClick={() => setPage(currentPage + 1)}><Icon name="right" size={16} /></button></div></div>
        <div className={`activity-data-note ${data.partial ? 'partial-note' : ''}`}><span>{data.partial ? 'Dados parciais: os números representam apenas os commits carregados. ' : ''}{source === 'snapshot' ? 'Exibindo o registro salvo. ' : ''}Atualizado em {new Date(data.generatedAt).toLocaleString('pt-BR', { timeZone: data.timeZone, dateStyle: 'short', timeStyle: 'short' })}.</span><button onClick={() => setRetry(value => value + 1)} disabled={loading}>Atualizar <Icon name="right" size={13} /></button></div>
      </>}
    </Reveal>
    <div className="activity-source"><p>Commits públicos na branch padrão. Repositórios privados não entram nesta contagem.<br />Datas no fuso de São Paulo. Um commit pode levar algum tempo para aparecer na busca do GitHub.</p><a className="text-link" href={data?.sourceUrl ?? 'https://github.com/GabrielFerreiraTelles'} target="_blank" rel="noreferrer">Conferir no GitHub <Icon name="arrow" size={15} /></a></div>
  </section>
}
