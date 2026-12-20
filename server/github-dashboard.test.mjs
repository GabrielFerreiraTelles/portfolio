import test from 'node:test'
import assert from 'node:assert/strict'
import verified from '../public/github-activity.json' with { type: 'json' }
import { fetchContributions, fetchDashboard, normalizeContributions, preservesVerifiedCoverage } from './github-dashboard.mjs'

const calendar = { totalContributions: 3, weeks: [{ contributionDays: [{ date: '2026-12-09', contributionCount: 1 }, { date: '2026-12-10', contributionCount: 2 }] }] }

test('official contributions are distinct from public commits and contain only aggregate data', () => {
  const data = normalizeContributions(calendar)
  assert.equal(data.total, 3)
  assert.equal(data.scope, 'profile-contributions')
  assert.deepEqual(data.days.map(day => day.count), [1, 2])
  assert.ok(data.days.every(day => day.repositories.length === 0))
  assert.throws(() => normalizeContributions({ ...calendar, totalContributions: 4 }), /Inconsistent/)
})

test('verified owner calendar preserves every daily count and the exact official total', () => {
  assert.equal(verified.schemaVersion, 2)
  assert.equal(verified.contributions.total, 377)
  assert.equal(verified.contributions.days.reduce((sum, day) => sum + day.count, 0), 377)
  assert.equal(verified.contributions.days.filter(day => day.count > 0).length, 111)
  assert.equal(verified.publicCommits.total, 52)
  assert.ok(verified.contributions.days.every(day => day.repositories.length === 0))
})

test('rejects impossible dates and missing days in contribution calendars', () => {
  for (const dates of [
    ['2026-13-01', '2026-13-02'],
    ['2026-02-29', '2026-03-01'],
    ['2026-12-09', '2026-12-11'],
  ]) {
    const contributionDays = dates.map(date => ({ date, contributionCount: 1 }))
    assert.throws(() => normalizeContributions({ totalContributions: 2, weeks: [{ contributionDays }] }), /Invalid contribution calendar/)
  }
})

test('an incomplete public view cannot overwrite an owner-verified calendar', () => {
  const incomplete = { ...verified.contributions, days: verified.contributions.days.map(day => ({ ...day, count: 0 })) }
  assert.equal(preservesVerifiedCoverage(incomplete, verified.contributions), false)
  assert.equal(preservesVerifiedCoverage(verified.contributions, verified.contributions), true)
})

test('without a token, keep the full verified calendar rather than substituting public-only numbers', async () => {
  const result = await fetchDashboard({ token: '', fetcher: async () => { throw new Error('Offline') } })
  assert.equal(result.contributions.total, 377)
  assert.equal(result.contributionSync.mode, 'verified-snapshot')
  assert.equal(result.contributionSync.reason, 'token-required')
  assert.equal(result.publicCommits.total, 52)
})

test('authenticated calendar requests validate the owner and never expose credentials', async () => {
  const response = viewer => async () => ({ ok: true, json: async () => ({ data: { viewer: { login: viewer }, user: { contributionsCollection: { contributionCalendar: calendar } } } }) })
  const data = await fetchContributions({ token: 'private-test-token', fetcher: response('GabrielFerreiraTelles') })
  assert.equal(data.total, 3)
  assert.ok(!JSON.stringify(data).includes('private-test-token'))
  await assert.rejects(fetchContributions({ token: 'private-test-token', fetcher: response('another-user') }), /owner access/)
})
