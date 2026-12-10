import { readProfile } from '../server/github-profile.mjs'

export default async function handler(request, response) {
  if (request.method !== 'GET') { response.setHeader('Allow', 'GET'); return response.status(405).json({ error: 'Method not allowed' }) }
  try {
    const data = await readProfile()
    response.setHeader('Cache-Control', 'public, s-maxage=21600, stale-while-revalidate=86400')
    return response.status(200).json(data)
  } catch {
    response.setHeader('Cache-Control', 'no-store')
    return response.status(503).json({ error: 'Perfil do GitHub indisponível.' })
  }
}
