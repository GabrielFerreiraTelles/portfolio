import { USERNAME } from './github-activity.mjs'

export function summarizeProfile(user, repositories, now = new Date()) {
  if (user.login !== USERNAME || !Number.isInteger(user.public_repos) || !Array.isArray(repositories)) throw new Error('Invalid public profile')
  const publicRepos = repositories.filter(repo => repo.private === false && repo.owner?.login === USERNAME)
  const counts = new Map()
  for (const repo of publicRepos) if (repo.language) counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1)
  return {
    username: USERNAME, publicRepositories: user.public_repos,
    analyzedRepositories: publicRepos.length,
    languages: Array.from(counts, ([name, repositories]) => ({ name, repositories })).sort((a, b) => b.repositories - a.repositories || a.name.localeCompare(b.name)),
    repositoriesWithoutLanguage: publicRepos.filter(repo => !repo.language).length,
    partial: publicRepos.length !== user.public_repos,
    generatedAt: now.toISOString(), sourceUrl: `https://github.com/${USERNAME}?tab=repositories`,
  }
}

export async function fetchProfile({ fetcher = fetch, token = process.env.GITHUB_TOKEN } = {}) {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'Gabriel-Portfolio', 'X-GitHub-Api-Version': '2022-11-28', ...(token ? { Authorization: `Bearer ${token}` } : {}) }
  const request = async path => {
    const response = await fetcher(`https://api.github.com${path}`, { headers, signal: AbortSignal.timeout(8000) })
    if (!response.ok) throw new Error('GitHub profile unavailable')
    return response.json()
  }
  const [user, repos] = await Promise.all([request(`/users/${USERNAME}`), request(`/users/${USERNAME}/repos?type=owner&sort=updated&per_page=100`)])
  return summarizeProfile(user, repos)
}

let cached, pending
export async function readProfile(options = {}) {
  if (cached && Date.now() - cached.at < 6 * 60 * 60 * 1000) return cached.data
  pending ??= fetchProfile(options).then(data => { cached = { at: Date.now(), data }; return data }).finally(() => { pending = undefined })
  return pending
}
