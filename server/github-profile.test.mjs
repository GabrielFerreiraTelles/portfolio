import test from 'node:test'
import assert from 'node:assert/strict'
import { summarizeProfile, fetchProfile } from './github-profile.mjs'

const username = 'GabrielFerreiraTelles'
const repo = (name, language, privateRepo = false) => ({ name, language, private: privateRepo, owner: { login: username } })

test('public profile counts repositories per primary language without exposing private projects', () => {
  const result = summarizeProfile({ login: username, public_repos: 3 }, [repo('one', 'JavaScript'), repo('two', 'JavaScript'), repo('three', null), repo('secret', 'Python', true)])
  assert.equal(result.publicRepositories, 3)
  assert.equal(result.analyzedRepositories, 3)
  assert.equal(result.partial, false)
  assert.deepEqual(result.languages, [{ name: 'JavaScript', repositories: 2 }])
  assert.equal(result.repositoriesWithoutLanguage, 1)
  assert.ok(!JSON.stringify(result).includes('secret'))
})

test('labels a limited repository sample and rejects another account', () => {
  assert.equal(summarizeProfile({ login: username, public_repos: 101 }, [repo('one', 'Python')]).partial, true)
  assert.throws(() => summarizeProfile({ login: 'someone-else', public_repos: 1 }, []), /Invalid/)
})

test('public profile requests do not expose the server token in the response', async () => {
  const result = await fetchProfile({ token: 'test-profile-token', fetcher: async url => ({ ok: true, json: async () => url.includes('/repos?') ? [repo('one', 'TypeScript')] : { login: username, public_repos: 1 } }) })
  assert.equal(result.publicRepositories, 1)
  assert.ok(!JSON.stringify(result).includes('test-profile-token'))
  await assert.rejects(fetchProfile({ token: '', fetcher: async () => ({ ok: false }) }), /unavailable/)
})
