import test from 'node:test'
import assert from 'node:assert/strict'
import { aggregateCommits, fetchActivity, period } from './github-activity.mjs'

const item = (sha, date, name = 'example') => ({
  sha,
  commit: { committer: { date } },
  repository: { name, owner: { login: 'GabrielFerreiraTelles' } },
})

test('365 local calendar days, including leap-year boundaries', () => {
  assert.deepEqual(period(new Date('2026-12-11T02:00:00Z')), { from: '2025-12-11', to: '2026-12-10' })
  const leap = period(new Date('2024-03-01T15:00:00Z'))
  const result = aggregateCommits([], leap)
  assert.equal(result.days.length, 365)
  assert.ok(result.days.some(day => day.date === '2024-02-29'))
})

test('deduplicates SHAs, fills zero days and groups by São Paulo date', () => {
  const result = aggregateCommits([
    item('a', '2026-12-10T02:59:59Z'), item('a', '2026-12-10T02:59:59Z'),
    item('b', '2026-12-10T03:00:00Z', 'other'), item('c', '2026-12-11T03:00:00Z'),
  ], { from: '2026-12-08', to: '2026-12-10' })
  assert.equal(result.total, 2)
  assert.equal(result.repositoryCount, 2)
  assert.deepEqual(result.days.map(day => day.count), [0, 1, 1])
  assert.deepEqual(result.days[1].repositories, ['GabrielFerreiraTelles/example'])
})

test('keeps identically named public repositories distinct by owner', () => {
  const date = '2026-12-10T15:00:00Z'
  const result = aggregateCommits([
    { ...item('a', date, 'app'), repository: { name: 'app', full_name: 'Team-A/app' } },
    { ...item('b', date, 'app'), repository: { name: 'app', owner: { login: 'Team-B' } } },
    { ...item('c', date), repository: { full_name: 'Team-A/private', private: true } },
  ], { from: '2026-12-10', to: '2026-12-10' })
  assert.equal(result.total, 2)
  assert.equal(result.repositoryCount, 2)
  assert.deepEqual(result.days[0].repositories, ['Team-A/app', 'Team-B/app'])
})

test('paginates real commit results and keeps the token server-side', async () => {
  const requests = []
  const result = await fetchActivity({ now: new Date('2026-12-10T15:00:00Z'), token: 'test-token', fetcher: async (url, options) => {
    requests.push({ url, options })
    const page = new URL(url).searchParams.get('page')
    return { ok: true, json: async () => ({ total_count: 101, incomplete_results: false, items: Array.from({ length: page === '1' ? 100 : 1 }, (_, i) => item(`${page}-${i}`, '2026-12-10T15:00:00Z')) }) }
  } })
  assert.equal(result.total, 101)
  assert.equal(result.partial, false)
  assert.equal(requests.length, 2)
  assert.equal(requests[0].options.headers.Authorization, 'Bearer test-token')
  assert.ok(!JSON.stringify(result).includes('test-token'))
  assert.ok(decodeURIComponent(requests[0].url).includes('is:public'))
})

test('exposes incomplete search and rejects rate-limit errors without inventing counts', async () => {
  const result = await fetchActivity({ token: '', fetcher: async () => ({ ok: true, json: async () => ({ total_count: 1, incomplete_results: true, items: [item('a', new Date().toISOString())] }) }) })
  assert.equal(result.partial, true)
  await assert.rejects(fetchActivity({ token: '', fetcher: async () => ({ ok: false, status: 403 }) }), /rate limit/)
})

test('keeps verified commits and marks partial data if a later page fails', async () => {
  let calls = 0
  const result = await fetchActivity({ now: new Date('2026-12-10T15:00:00Z'), token: '', fetcher: async () => {
    if (++calls > 1) throw new Error('Network unavailable')
    return { ok: true, json: async () => ({ total_count: 101, incomplete_results: false, items: Array.from({ length: 100 }, (_, index) => item(String(index), '2026-12-10T15:00:00Z')) }) }
  } })
  assert.equal(result.partial, true)
  assert.equal(result.total, 100)
  assert.equal(result.reportedTotal, 101)
})
