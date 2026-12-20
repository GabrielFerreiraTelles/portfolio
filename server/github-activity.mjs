export const USERNAME = 'GabrielFerreiraTelles'
export const TIME_ZONE = 'America/Sao_Paulo'
const DAY = 86_400_000
const dateFormatter = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' })
export const localDate = value => dateFormatter.format(new Date(value))

export function period(now = new Date()) {
  const to = localDate(now)
  const from = new Date(Date.parse(`${to}T12:00:00Z`) - 364 * DAY).toISOString().slice(0, 10)
  return { from, to }
}

export function aggregateCommits(items, { from, to, generatedAt = new Date().toISOString(), partial = false, reportedTotal }) {
  const days = new Map()
  for (let time = Date.parse(`${from}T12:00:00Z`); time <= Date.parse(`${to}T12:00:00Z`); time += DAY) {
    const date = new Date(time).toISOString().slice(0, 10)
    days.set(date, { date, count: 0, repositories: [] })
  }
  const seen = new Set()
  const repositories = new Set()
  for (const item of items) {
    if (!item.sha || seen.has(item.sha) || !item.commit?.committer?.date || item.repository?.private === true) continue
    seen.add(item.sha)
    const day = days.get(localDate(item.commit.committer.date))
    if (!day) continue
    day.count++
    const repository = item.repository
    const owner = repository?.owner?.login
    const fullName = repository?.full_name || (owner && repository.name ? `${owner}/${repository.name}` : null)
    if (fullName) {
      repositories.add(fullName)
      if (!day.repositories.includes(fullName)) day.repositories.push(fullName)
    }
  }
  const result = Array.from(days.values())
  const total = result.reduce((sum, day) => sum + day.count, 0)
  return {
    username: USERNAME, generatedAt, from, to, timeZone: TIME_ZONE,
    scope: 'public-default-branch', partial, total, reportedTotal: reportedTotal ?? total,
    repositoryCount: repositories.size, days: result,
    sourceUrl: `https://github.com/search?q=${encodeURIComponent(`author:${USERNAME} is:public committer-date:${from}..${to}`)}&type=commits`,
  }
}

let cached
let pending

export async function fetchActivity({ fetcher = fetch, now = new Date(), token = process.env.GITHUB_TOKEN } = {}) {
  const { from, to } = period(now)
  // Explicit UTC bounds correspond to whole calendar days in São Paulo.
  const end = new Date(Date.parse(`${to}T03:00:00Z`) + DAY - 1000).toISOString()
  const query = `author:${USERNAME} is:public committer-date:${from}T03:00:00Z..${end}`
  const items = []
  const deadline = Date.now() + 45_000
  let reportedTotal = 0
  let partial = false
  for (let page = 1; page <= 10; page++) {
    if (items.length && Date.now() > deadline) { partial = true; break }
    const url = `https://api.github.com/search/commits?q=${encodeURIComponent(query)}&sort=committer-date&order=desc&per_page=100&page=${page}`
    let response
    try { response = await fetcher(url, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'Gabriel-Portfolio', 'X-GitHub-Api-Version': '2022-11-28', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      signal: AbortSignal.timeout(12000),
    }) } catch (error) {
      if (items.length) { partial = true; break }
      throw error
    }
    if (!response.ok) {
      if (items.length) { partial = true; break }
      throw new Error(response.status === 403 || response.status === 429 ? 'GitHub rate limit' : 'GitHub unavailable')
    }
    const data = await response.json()
    if (!Array.isArray(data.items) || typeof data.total_count !== 'number') throw new Error('Invalid GitHub response')
    reportedTotal = data.total_count
    partial ||= Boolean(data.incomplete_results) || reportedTotal > 1000
    items.push(...data.items)
    if (items.length >= reportedTotal || data.items.length < 100) break
  }
  return aggregateCommits(items, { from, to, generatedAt: now.toISOString(), partial, reportedTotal })
}

export async function readActivity(options = {}) {
  if (cached && Date.now() - cached.at < 30 * 60 * 1000) return cached.data
  if (!pending) pending = fetchActivity(options).then(data => { cached = { at: Date.now(), data }; return data }).finally(() => { pending = undefined })
  return pending
}
