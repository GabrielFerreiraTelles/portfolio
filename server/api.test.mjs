import test from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { fileURLToPath } from 'node:url'
import verified from '../public/github-activity.json' with { type: 'json' }

const execute = promisify(execFile)
const projectRoot = fileURLToPath(new URL('../', import.meta.url))

// Each cold start gets isolated module caches and a deterministic GitHub response.
const scenario = `
  import verified from './public/github-activity.json' with { type: 'json' }
  const mode = process.env.QA_API_MODE
  const name = process.env.QA_API_NAME
  let requests = 0
  globalThis.fetch = async url => {
    requests++
    if (mode === 'offline') throw new Error('Upstream unavailable: qa-only-test-token')
    const invalid = mode === 'invalid'
    if (url.endsWith('/graphql')) return Response.json({ data: {
      viewer: { login: invalid ? 'wrong-owner' : verified.username },
      user: { contributionsCollection: { contributionCalendar: {
        totalContributions: verified.contributions.total,
        weeks: [{ contributionDays: verified.contributions.days.map(day => ({
          date: day.date, contributionCount: day.count,
          contributionLevel: day.count ? 'SECOND_QUARTILE' : 'NONE',
        })) }],
      } } },
    } })
    if (url.includes('/search/commits')) return Response.json({ total_count: 0, items: invalid ? null : [], incomplete_results: false })
    if (url.includes('/repos?')) return Response.json([
      { private: false, owner: { login: verified.username }, language: 'TypeScript', name: 'public-example' },
      { private: true, owner: { login: verified.username }, language: 'Python', name: 'private-example-must-not-leak' },
    ])
    return Response.json({ login: invalid ? 'wrong-owner' : verified.username, public_repos: 1 })
  }
  const { default: handler } = await import('./api/' + name + '.mjs')
  async function invoke(method) {
    const response = {
      headers: {}, statusCode: 200, body: null,
      setHeader(name, value) { this.headers[name.toLowerCase()] = value; return this },
      status(code) { this.statusCode = code; return this },
      json(body) { this.body = body; return this },
    }
    await handler({ method }, response)
    return { status: response.statusCode, headers: response.headers, body: response.body }
  }
  const rejected = []
  for (const method of ['POST', 'PUT', 'DELETE', 'HEAD', 'OPTIONS']) rejected.push(await invoke(method))
  const requestsAfterRejectedMethods = requests
  const first = await invoke('GET')
  const requestsAfterFirstGet = requests
  const second = await invoke('GET')
  console.log(JSON.stringify({ rejected, requestsAfterRejectedMethods, first, second, requestsAfterFirstGet, requests }))
`

async function run(name, mode) {
  const { stdout } = await execute(process.execPath, ['--input-type=module', '--eval', scenario], {
    cwd: projectRoot,
    env: { ...process.env, QA_API_NAME: name, QA_API_MODE: mode, GITHUB_TOKEN: mode === 'offline' ? '' : 'qa-only-test-token' },
    timeout: 15_000,
    maxBuffer: 1_000_000,
  })
  assert.ok(!stdout.includes('qa-only-test-token'))
  assert.ok(!stdout.includes('private-example-must-not-leak'))
  const result = JSON.parse(stdout)
  assert.equal(result.requestsAfterRejectedMethods, 0)
  for (const response of result.rejected) {
    assert.equal(response.status, 405)
    assert.equal(response.headers.allow, 'GET')
    assert.deepEqual(response.body, { error: 'Method not allowed' })
  }
  return result
}

test('Vercel activity endpoint returns the authenticated calendar, rejects unsupported methods and caches reads', async () => {
  const result = await run('github-activity', 'success')
  assert.equal(result.first.status, 200)
  assert.equal(result.first.body.contributionSync.mode, 'authenticated-live')
  assert.equal(result.first.body.contributions.total, verified.contributions.total)
  assert.ok(result.first.body.contributions.days.every(day => day.repositories.length === 0))
  assert.match(result.first.headers['cache-control'], /s-maxage=1800/)
  assert.equal(result.requests, result.requestsAfterFirstGet)
  assert.deepEqual(result.first, result.second)
})

test('Vercel activity endpoint preserves verified snapshots when GitHub is offline or returns invalid data', async () => {
  for (const mode of ['offline', 'invalid']) {
    const result = await run('github-activity', mode)
    assert.equal(result.first.status, 200)
    assert.equal(result.first.body.contributionSync.mode, 'verified-snapshot')
    assert.equal(result.first.body.publicCommitSync.mode, 'snapshot')
    assert.deepEqual(result.first.body.contributions, verified.contributions)
    assert.deepEqual(result.first.body.publicCommits, verified.publicCommits)
  }
})

test('Vercel profile endpoint returns only public data, rejects unsupported methods and caches reads', async () => {
  const result = await run('github-profile', 'success')
  assert.equal(result.first.status, 200)
  assert.equal(result.first.body.publicRepositories, 1)
  assert.equal(result.first.body.analyzedRepositories, 1)
  assert.deepEqual(result.first.body.languages, [{ name: 'TypeScript', repositories: 1 }])
  assert.match(result.first.headers['cache-control'], /s-maxage=21600/)
  assert.equal(result.requests, result.requestsAfterFirstGet)
  assert.deepEqual(result.first, result.second)
})

test('Vercel profile endpoint returns an uncached generic error when GitHub is offline or returns another user', async () => {
  for (const mode of ['offline', 'invalid']) {
    const result = await run('github-profile', mode)
    assert.equal(result.first.status, 503)
    assert.equal(result.first.headers['cache-control'], 'no-store')
    assert.deepEqual(result.first.body, { error: 'Perfil do GitHub indisponível.' })
    assert.ok(result.requests > result.requestsAfterFirstGet)
  }
})
