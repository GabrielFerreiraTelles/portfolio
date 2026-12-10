import { defineConfig, loadEnv } from 'vite'
import { readDashboard } from './server/github-dashboard.mjs'
import { readProfile } from './server/github-profile.mjs'

function activityMiddleware(server) {
  const environment = loadEnv(server.config.mode, server.config.root, 'GITHUB_')
  server.middlewares.use('/api/github-profile', async (request, response) => {
    response.setHeader('Content-Type', 'application/json; charset=utf-8')
    if (request.method !== 'GET') { response.statusCode = 405; response.setHeader('Allow', 'GET'); response.end(JSON.stringify({ error: 'Method not allowed' })); return }
    try { response.end(JSON.stringify(await readProfile({ token: process.env.GITHUB_TOKEN || environment.GITHUB_TOKEN }))) }
    catch { response.statusCode = 503; response.end(JSON.stringify({ error: 'GitHub unavailable' })) }
  })
  server.middlewares.use('/api/github-activity', async (request, response) => {
    response.setHeader('Content-Type', 'application/json; charset=utf-8')
    if (request.method !== 'GET') { response.statusCode = 405; response.setHeader('Allow', 'GET'); response.end(JSON.stringify({ error: 'Method not allowed' })); return }
    try { response.end(JSON.stringify(await readDashboard({ token: process.env.GITHUB_TOKEN || environment.GITHUB_TOKEN }))) }
    catch { response.statusCode = 503; response.end(JSON.stringify({ error: 'GitHub unavailable' })) }
  })
}

export default defineConfig({
  esbuild: { jsx: 'automatic' },
  plugins: [{ name: 'github-activity', configureServer: activityMiddleware, configurePreviewServer: activityMiddleware }, {
    name: 'portfolio-production-metadata',
    transformIndexHtml(html) {
      const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
      if (!host) return html
      const origin = `https://${host}`
      return html.replace('content="/social-card.png"', `content="${origin}/social-card.png"`)
        .replace('</head>', `<link rel="canonical" href="${origin}/" /><meta property="og:url" content="${origin}/" /></head>`)
    },
  }],
})
