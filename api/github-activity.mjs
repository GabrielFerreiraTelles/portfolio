import { readDashboard } from '../server/github-dashboard.mjs'

export default async function handler(request, response) {
  if (request.method !== 'GET') { response.setHeader('Allow', 'GET'); return response.status(405).json({ error: 'Method not allowed' }) }
  try {
    const data = await readDashboard()
    response.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=86400')
    return response.status(200).json(data)
  } catch {
    response.setHeader('Cache-Control', 'no-store')
    return response.status(503).json({ error: 'Não foi possível atualizar a atividade no GitHub.' })
  }
}
