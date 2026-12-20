import { useLanguage } from '../Language'
import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from './Icon'
import { Reveal, TypeText } from './Motion'
import { GitHubProfile } from './GitHubProfile'

type Day = { date: string; count: number; level?: number; repositories: string[] }
type Activity = { username: string; generatedAt: string; from: string; to: string; timeZone: string; scope: string; partial: boolean; total: number; reportedTotal: number; repositoryCount: number | null; sourceUrl: string; days: Day[] }
type Dashboard = { schemaVersion: 2; username: string; contributions: Activity; publicCommits: Activity; contributionSync: { mode: string; reason: string | null }; publicCommitSync: { mode: string } }
type Metric = 'contributions' | 'publicCommits'
type ActivityView = { data: Activity; source: 'live' | 'snapshot'; refreshFailed: boolean }
type ActivityViews = Record<Metric, ActivityView>
const dayInMs = 86_400_000
const dateFormatters = new Map<string, Intl.DateTimeFormat>()
const dateLabels = new Map<string, string>()
function formatDate(date: string, locale: string, options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' }) {
  const key = `${locale}:${JSON.stringify(options)}`
  const cacheKey = `${date}:${key}`
  const cached = dateLabels.get(cacheKey)
  if (cached) return cached
  let formatter = dateFormatters.get(key)
  if (!formatter) { formatter = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...options }); dateFormatters.set(key, formatter) }
  const label = formatter.format(new Date(`${date}T12:00:00Z`))
  dateLabels.set(cacheKey, label)
  return label
}
const level = (value: number, max: number) => !value ? 0 : Math.max(1, Math.ceil(value / Math.max(max, 1) * 4))

function calendarTimestamp(value: unknown) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN
  const timestamp = Date.parse(`${value}T00:00:00Z`)
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value ? timestamp : NaN
}

function validActivity(value: unknown, scope = 'public-default-branch'): value is Activity {
  if (!value || typeof value !== 'object') return false
  const data = value as Activity
  const from = calendarTimestamp(data.from)
  return data.username === 'GabrielFerreiraTelles' && data.scope === scope && typeof data.partial === 'boolean' && Number.isFinite(data.total)
    && typeof data.generatedAt === 'string' && Number.isFinite(Date.parse(data.generatedAt)) && Number.isFinite(from)
    && Array.isArray(data.days) && data.days.length > 0 && data.days.length <= 371
    && data.days.every((day, index) => day && calendarTimestamp(day.date) === from + index * dayInMs
      && Number.isInteger(day.count) && day.count >= 0
      && Array.isArray(day.repositories) && day.repositories.every(repo => typeof repo === 'string'))
    && data.to === data.days.at(-1)?.date
    && data.days.reduce((sum, day) => sum + day.count, 0) === data.total
}

function validDashboard(value: unknown): value is Dashboard {
  if (!value || typeof value !== 'object') return false
  const result = value as Dashboard
  return result.schemaVersion === 2 && result.username === 'GabrielFerreiraTelles' && validActivity(result.contributions, 'profile-contributions') && validActivity(result.publicCommits) && ['authenticated-live', 'verified-snapshot'].includes(result.contributionSync?.mode) && ['live', 'snapshot'].includes(result.publicCommitSync?.mode)
}

function mergeViews(dashboard: Dashboard, previous: ActivityViews | null, requestFailed = false): ActivityViews {
  function merge(metric: Metric, live: boolean): ActivityView {
    const data = dashboard[metric]
    const current = previous?.[metric]
    if (current) {
      const older = data.to < current.data.to || Date.parse(data.generatedAt) < Date.parse(current.data.generatedAt)
      const unchangedSnapshot = !live && current.source === 'live'
        && data.to === current.data.to && data.generatedAt === current.data.generatedAt
      if (older || unchangedSnapshot) return { ...current, refreshFailed: true }
    }
    return { data, source: live ? 'live' : 'snapshot', refreshFailed: requestFailed && !!current }
  }
  return {
    contributions: merge('contributions', !requestFailed && dashboard.contributionSync.mode === 'authenticated-live'),
    publicCommits: merge('publicCommits', !requestFailed && dashboard.publicCommitSync.mode === 'live'),
  }
}

function RepositoryName({ name }: { name: string }) {
  // Older snapshots recorded only the repository name, without its owner.
  if (!/^[a-z0-9-]+\/[a-z0-9_.-]+$/i.test(name) || /\/\.{1,2}$/.test(name)) return <span className="legacy-repository">{name}</span>
  const [owner, repository] = name.split('/')
  return <a href={`https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`} target="_blank" rel="noreferrer">{name}</a>
}

export const GitHubActivity = memo(GitHubActivityContent)

function GitHubActivityContent() {
  const { t, locale } = useLanguage()
  const dateLabel = (date: string, options?: Intl.DateTimeFormatOptions) => formatDate(date, locale, options)
  const number = (value: number) => value.toLocaleString(locale)
  const [views, setViews] = useState<ActivityViews | null>(null)
  const [metric, setMetric] = useState<Metric>('contributions')
  const [loading, setLoading] = useState(true)
  const [retry, setRetry] = useState(0)
  const [range, setRange] = useState(365)
  const [selected, setSelected] = useState<string | null>(null)
  const [focusDate, setFocusDate] = useState<string | null>(null)
  const [includeEmpty, setIncludeEmpty] = useState(false)
  const [page, setPage] = useState(0)
  const scrollRef = useRef<HTMLDivElement>(null)
  const view = views?.[metric]
  const data = view?.data ?? null
  const source = view?.source ?? 'error'
  const countLabel = (count: number) => metric === 'contributions' ? count === 1 ? t('contribuição') : t('contribuições') : count === 1 ? t('commit público') : t('commits públicos')

  useEffect(() => {
    let disposed = false
    let activeRequest: AbortController | undefined
    setLoading(true)
    async function read(url: string, timeout: number) {
      const controller = new AbortController()
      activeRequest = controller
      const timer = setTimeout(() => controller.abort(), timeout)
      try {
        const response = await fetch(url, { signal: controller.signal })
        if (!response.ok) throw new Error('Activity unavailable')
        const result: unknown = await response.json()
        if (!validDashboard(result)) throw new Error('Invalid activity data')
        return result
      } finally { clearTimeout(timer) }
    }
    async function load() {
      try {
        const result = await read('/api/github-activity', 9000)
        if (!disposed) setViews(previous => mergeViews(result, previous))
      } catch {
        if (disposed) return
        try {
          const result = await read('/github-activity.json', 6000)
          if (!disposed) setViews(previous => mergeViews(result, previous, true))
        } catch {
          if (!disposed) setViews(previous => previous && {
            contributions: { ...previous.contributions, refreshFailed: true },
            publicCommits: { ...previous.publicCommits, refreshFailed: true },
          })
        }
      } finally { if (!disposed) setLoading(false) }
    }
    void load()
    return () => { disposed = true; activeRequest?.abort() }
  }, [retry])

  const days = useMemo(() => data ? range === 365 ? data.days : data.days.slice(-range) : [], [data, range])
  const selectedDate = days.some(day => day.date === selected) ? selected : null
  const calendarTabStop = days.some(day => day.date === focusDate) ? focusDate : days.at(-1)?.date
  const stats = useMemo(() => {
    let streak = 0, longest = 0
    for (const day of days) { streak = day.count ? streak + 1 : 0; longest = Math.max(longest, streak) }
    return { total: days.reduce((sum, day) => sum + day.count, 0), active: days.filter(day => day.count).length, longest, peak: Math.max(0, ...days.map(day => day.count)) }
  }, [days])
  const rows = days.filter(day => selectedDate ? day.date === selectedDate : includeEmpty || day.count > 0).reverse()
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

  useEffect(() => {
    setSelected(current => days.some(day => day.date === current) ? current : null)
    setFocusDate(current => days.some(day => day.date === current) ? current : null)
  }, [days])

  function clearSelection() {
    setSelected(null)
    setPage(0)
    scrollRef.current?.querySelector<HTMLButtonElement>(`[data-date="${selectedDate}"]`)?.focus()
  }

  return <section className="section container activity-section" id="atividade" aria-labelledby="activity-title">
    <div className="section-heading"><h2 id="activity-title">{t('Atividade no GitHub')}</h2><p>{t('Contribuições, repositórios e linguagens do meu perfil.')}</p></div>
    <GitHubProfile /><div className="activity-view-tabs" role="group" aria-label={t("Tipo de atividade")}>{[{ id: 'contributions' as const, label: t('Contribuições do perfil') }, { id: 'publicCommits' as const, label: t('Commits públicos detalhados') }].map(item => <button key={item.id} aria-pressed={metric === item.id} onClick={() => { setMetric(item.id); setSelected(null); setFocusDate(null); setPage(0) }}>{t(item.label)}</button>)}</div><Reveal className="activity-panel">
      <div className="activity-toolbar"><div className="github-identity"><Icon name="github" size={22} /><span>GabrielFerreiraTelles<small><i className={source === 'live' && !loading && !view?.refreshFailed ? 'live-dot' : ''} />{loading ? t('Atualizando atividade…') : view?.refreshFailed ? t('Últimos dados disponíveis') : source === 'live' ? metric === 'contributions' ? t('Calendário completo sincronizado') : t('Commits públicos sincronizados') : source === 'snapshot' ? metric === 'contributions' ? t('Calendário completo verificado') : t('Último registro público verificado') : t('Dados indisponíveis')}</small></span></div><div className="period-tabs" role="group" aria-label={t("Período da atividade")}>{[30, 90, 365].map(value => <button key={value} aria-pressed={range === value} onClick={() => { setRange(value); setSelected(null); setFocusDate(null); setPage(0) }}>{value === 365 ? t('12 meses') : t('{count} dias', { count: value })}</button>)}</div></div>
      {loading && !data ? <div className="activity-loading" role="status"><span className="loading-line" /><TypeText>{t("Buscando a atividade no GitHub…")}</TypeText></div> : !data ? <div className="activity-unavailable" role="status"><Icon name="github" size={32} /><h3>{t("Os dados não carregaram desta vez.")}</h3><p>{t("Você ainda pode consultar a atividade no meu perfil.")}</p><button className="button button-secondary" onClick={() => setRetry(value => value + 1)}>{t("Tentar novamente")} <Icon name="right" size={16} /></button></div> : <>
        <div className="activity-stats">{[{ value: stats.total, label: metric === 'contributions' ? t('contribuições no período') : t('commits públicos no período'), icon: 'code' as const }, { value: stats.active, label: metric === 'contributions' ? t('dias com contribuições') : t('dias com commits públicos'), icon: 'calendar' as const }, { value: stats.longest, label: t('dias na maior sequência'), icon: 'layers' as const }, { value: stats.peak, label: metric === 'contributions' ? t('contribuições no dia mais ativo') : t('commits no dia mais ativo'), icon: 'spark' as const }].map(stat => <div key={stat.label}><span><Icon name={stat.icon} size={17} /><TypeText>{t(stat.label)}</TypeText></span><strong>{data.partial ? '≥ ' : ''}{number(stat.value)}</strong></div>)}</div>
        <div className="calendar-header"><span>{dateLabel(days[0].date)} <span className="muted">—</span> {dateLabel(days[days.length - 1].date)}</span><span className="calendar-instruction">{t("Selecione um dia para ver os detalhes")}</span></div>
        <div className="heatmap-layout"><div className="weekday-labels" aria-hidden="true"><span>{t("Seg")}</span><span>{t("Qua")}</span><span>{t("Sex")}</span></div><div className="heatmap-scroll" ref={scrollRef}><div className="heatmap-inner" style={{ minWidth: `${columns * 28}px` }}><div className="heatmap-months" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>{months.map((month, index) => <span key={index}>{month}</span>)}</div><div className="heatmap" role="group" aria-label={metric === 'contributions' ? t('Calendário de contribuições por dia') : t('Calendário de commits públicos por dia')} style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>{cells.map((day, index) => day ? <button key={day.date} className={`heat-cell level-${day.level ?? level(day.count, stats.peak)} ${selectedDate === day.date ? 'cell-selected' : ''}`} data-date={day.date} tabIndex={calendarTabStop === day.date ? 0 : -1} aria-label={`${dateLabel(day.date)}: ${day.count} ${countLabel(day.count)}${data.partial ? t(' nos dados carregados') : ''}`} aria-pressed={selectedDate === day.date} title={`${dateLabel(day.date)} · ${day.count} ${countLabel(day.count)}`} onFocus={() => setFocusDate(day.date)} onClick={() => { setSelected(selectedDate === day.date ? null : day.date); setPage(0) }} onKeyDown={event => {
          const movement: Record<string, number> = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1, Home: -days.length, End: days.length }
          if (!(event.key in movement)) return
          event.preventDefault()
          const destination = days[Math.max(0, Math.min(days.length - 1, days.findIndex(item => item.date === day.date) + movement[event.key]))]
          setFocusDate(destination.date)
          scrollRef.current?.querySelector<HTMLButtonElement>(`[data-date="${destination.date}"]`)?.focus()
        }} /> : <span className="heat-cell heat-empty" key={`empty-${index}`} />)}</div></div></div></div>
        <div className="calendar-footer"><span><span className="small-purple-dot" />{stats.active} {t('dias com atividade no período')}</span><div className="heatmap-legend" aria-label={t("Escala de intensidade da atividade")}><span>{t("Menos")}</span>{[0, 1, 2, 3, 4].map(value => <i key={value} className={`level-${value}`} />)}<span>{t("Mais")}</span></div></div>
        <div className="daily-header"><h3><TypeText>{t("Dia a dia")}</TypeText><span>{selectedDate ? '01' : rows.length.toString().padStart(2, '0')}</span></h3>{selectedDate ? <button className="text-link" onClick={clearSelection}>{t("Limpar seleção")} <Icon name="close" size={14} /></button> : <label className="empty-days-toggle"><input type="checkbox" checked={includeEmpty} onChange={event => { setIncludeEmpty(event.target.checked); setPage(0) }} /> {t("Incluir dias sem atividade")}</label>}</div>
        <p className="table-scroll-hint">{t("Deslize para ver todas as colunas")} <Icon name="right" size={15} /></p><div className="daily-table-wrap" role="region" aria-label={t("Atividade por dia, role para ver todas as colunas")} tabIndex={0}><table className="daily-table"><caption className="sr-only">{metric === 'contributions' ? t('Contribuições por dia, conforme o calendário do GitHub') : t('Commits públicos por dia, datas no fuso de São Paulo')}</caption><thead><tr><th scope="col">{t("Data")}</th><th scope="col">{metric === 'contributions' ? t('Contribuições') : 'Commits'}</th><th scope="col">{metric === 'contributions' ? t('Detalhes') : t('Repositórios')}</th><th scope="col">{t("Atividade")}</th></tr></thead><tbody>{rows.slice(currentPage * 7, currentPage * 7 + 7).map(day => <tr key={day.date}><th scope="row">{dateLabel(day.date, { day: '2-digit', month: 'short', year: 'numeric' })}<small>{dateLabel(day.date, { weekday: 'long' })}</small></th><td><span className={`commit-count ${day.count ? 'has-commits' : ''}`}>{day.count}</span></td><td>{metric === 'contributions' ? <a href={`https://github.com/GabrielFerreiraTelles?tab=overview&from=${day.date}&to=${day.date}`} target="_blank" rel="noreferrer">{t("Ver no GitHub ↗")}</a> : day.repositories.length ? day.repositories.map(repo => <RepositoryName key={repo} name={repo} />) : <span className="muted">—</span>}</td><td><div className="activity-bar"><span style={{ width: `${day.count / Math.max(stats.peak, 1) * 100}%` }} /></div></td></tr>)}</tbody></table>{!rows.length && <p className="no-commits">{metric === 'contributions' ? t('Nenhuma contribuição registrada neste período.') : t('Nenhum commit público encontrado neste período.')}</p>}</div>
        <div className="table-pagination"><span>{t('{start}–{end} de {total} dias', { start: rows.length ? currentPage * 7 + 1 : 0, end: Math.min((currentPage + 1) * 7, rows.length), total: rows.length })}</span><div><button className="round-button" aria-label={t("Dias mais recentes")} disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}><Icon name="left" size={16} /></button><span aria-live="polite">{currentPage + 1} / {pages}</span><button className="round-button" aria-label={t("Dias anteriores")} disabled={currentPage + 1 >= pages} onClick={() => setPage(currentPage + 1)}><Icon name="right" size={16} /></button></div></div>
        <div className={`activity-data-note ${data.partial ? 'partial-note' : ''}`}><span role="status">{view?.refreshFailed && !loading && <>{t('Não foi possível atualizar. Exibindo os últimos dados carregados.')} </>}{data.partial ? t('Dados parciais: os números representam apenas os registros carregados. ') : ''}{source === 'snapshot' ? metric === 'contributions' ? t('Registro completo verificado. ') : t('Exibindo o registro público salvo. ') : ''}{t('Atualizado em')} {new Date(data.generatedAt).toLocaleString(locale, { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' })}.</span><button onClick={() => { if (!loading) setRetry(value => value + 1) }} aria-disabled={loading}>{t("Atualizar")} <Icon name="right" size={13} /></button></div>
      </>}
    </Reveal>
    <div className="activity-source"><p>{metric === 'contributions' ? <>{t("Calendário oficial do perfil: commits, pull requests, issues e outras contribuições. Inclui a atividade privada e em organizações.")}<br />{t("Atividade privada apresentada em números agregados. Datas conforme o calendário do GitHub.")}</> : <>{t("Commits públicos na branch padrão. Esta visão detalha um recorte da atividade do perfil.")}<br />{t("Datas no fuso de São Paulo. A indexação da busca do GitHub pode levar algum tempo.")}</>}</p><a className="text-link" href={data?.sourceUrl ?? 'https://github.com/GabrielFerreiraTelles'} target="_blank" rel="noreferrer">{t("Conferir no GitHub")} <Icon name="arrow" size={15} /></a></div>
  </section>
}
