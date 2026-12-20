import verified from '../public/github-activity.json' with { type: 'json' }
import { fetchActivity, USERNAME } from './github-activity.mjs'

export function normalizeContributions(calendar, { generatedAt = new Date().toISOString(), provenance = 'github-graphql' } = {}) {
  const levels = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 }
  const days = calendar?.weeks?.flatMap(week => week.contributionDays ?? []).map(day => ({ date: day.date, count: day.contributionCount, level: levels[day.contributionLevel], repositories: [] })).sort((a, b) => a.date.localeCompare(b.date))
  if (!days?.length || days.length > 371) throw new Error('Invalid contribution calendar')
  const start = Date.parse(`${days[0].date}T00:00:00Z`)
  const validDays = Number.isFinite(start) && days.every((day, index) => {
    const expectedDate = new Date(start + index * 86_400_000).toISOString().slice(0, 10)
    return day.date === expectedDate && Number.isInteger(day.count) && day.count >= 0
  })
  if (!validDays) throw new Error('Invalid contribution calendar')
  const total = days.reduce((sum, day) => sum + day.count, 0)
  if (!Number.isInteger(calendar.totalContributions) || total !== calendar.totalContributions) throw new Error('Inconsistent contribution calendar')
  return { username: USERNAME, metric: 'contributions', scope: 'profile-contributions', coverage: 'owner-authorized', provenance, generatedAt, from: days[0].date, to: days.at(-1).date, timeZone: 'UTC', partial: false, total, reportedTotal: total, repositoryCount: null, days, sourceUrl: `https://github.com/${USERNAME}` }
}

export async function fetchContributions({ fetcher = fetch, token = process.env.GITHUB_TOKEN } = {}) {
  if (!token) throw new Error('Contribution authentication unavailable')
  const response = await fetcher('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': 'Gabriel-Portfolio', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ query: 'query PortfolioContributions($login: String!) { viewer { login } user(login: $login) { contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { date contributionCount contributionLevel } } } } } }', variables: { login: USERNAME } }),
    signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) throw new Error('Contribution calendar unavailable')
  const result = await response.json()
  if (result.errors?.length || result.data?.viewer?.login !== USERNAME) throw new Error('Contribution owner access unavailable')
  return normalizeContributions(result.data?.user?.contributionsCollection?.contributionCalendar)
}

export function preservesVerifiedCoverage(candidate, snapshot) {
  if (candidate.to < snapshot.to) return false
  const counts = new Map(candidate.days.map(day => [day.date, day.count]))
  return snapshot.days.every(day => day.date < candidate.from || day.date > candidate.to || (counts.get(day.date) ?? -1) >= day.count)
}

export async function fetchDashboard({ fetcher = fetch, token = process.env.GITHUB_TOKEN, snapshot = verified } = {}) {
  const [calendar, commits] = await Promise.allSettled([
    fetchContributions({ fetcher, token }), fetchActivity({ fetcher, token }),
  ])
  const accepted = calendar.status === 'fulfilled' && preservesVerifiedCoverage(calendar.value, snapshot.contributions)
  return {
    schemaVersion: 2, username: USERNAME, generatedAt: new Date().toISOString(),
    contributions: accepted ? calendar.value : snapshot.contributions,
    publicCommits: commits.status === 'fulfilled' ? commits.value : snapshot.publicCommits,
    contributionSync: { mode: accepted ? 'authenticated-live' : 'verified-snapshot', reason: accepted ? null : !token ? 'token-required' : calendar.status === 'fulfilled' ? 'insufficient-coverage' : 'api-unavailable' },
    publicCommitSync: { mode: commits.status === 'fulfilled' ? 'live' : 'snapshot' },
  }
}

let cached, pending
export async function readDashboard(options = {}) {
  if (cached && Date.now() - cached.at < 30 * 60 * 1000) return cached.data
  pending ??= fetchDashboard(options).then(data => { cached = { at: Date.now(), data }; return data }).finally(() => { pending = undefined })
  return pending
}
