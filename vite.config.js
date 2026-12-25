import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { agentFiles, jsonLd, llmsTxt } from './src/agent/formats.js'
import { handleRpc } from './src/agent/mcp.js'
import { receive } from './src/lib/contact.js'
import { sendWith } from './src/lib/mail.js'
import { loadPosts, POSTS_DIR } from './src/blog/load.js'
import { blogPages, rss } from './src/blog/pages.js'
import { SITE } from './src/data/profile.js'

const TYPES = { json: 'application/json', xml: 'application/xml', txt: 'text/plain' }
const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

// On Vercel the files in api/ answer these. Here, `npm run dev` and `npm run preview` do.
const localApi = (server) => {
  server.middlewares.use('/api/mcp', async (req, res) => {
    let body = ''
    for await (const part of req) body += part
    let reply
    try { reply = handleRpc(JSON.parse(body)) } catch { res.statusCode = 400 }
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify(reply ?? null))
  })
  server.middlewares.use('/api/contact', async (req, res) => {
    let body = ''
    for await (const part of req) body += part
    try { body = JSON.parse(body) } catch { body = null }
    const { GMAIL_APP_PASSWORD } = loadEnv('', process.cwd(), 'GMAIL_')
    res.statusCode = await receive(body, { ip: 'local', send: sendWith(GMAIL_APP_PASSWORD) })
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ ok: res.statusCode === 200 }))
  })
}

// Serves llms.txt, profile.json and friends, and gives index.html the same facts
// for readers that do not run JavaScript.
const agentReadable = () => ({
  name: 'agent-readable',
  generateBundle() {
    for (const [fileName, source] of Object.entries(agentFiles())) {
      this.emitFile({ type: 'asset', fileName, source })
    }
  },
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const name = req.url.slice(1).split('?')[0]
      const files = agentFiles()
      if (!Object.hasOwn(files, name)) return next()
      res.setHeader('Content-Type', `${TYPES[name.split('.').pop()]}; charset=utf-8`)
      res.end(files[name])
    })
  },
  transformIndexHtml: {
    order: 'post',
    handler: (html) =>
      html
        .replace('</head>', () => `<script type="application/ld+json">${JSON.stringify(jsonLd()).replace(/</g, '\\u003c')}</script>\n</head>`)
        .replace('<div id="root"></div>', () => `<div id="root"></div>\n<noscript><pre style="white-space:pre-wrap;max-width:75ch;margin:2rem auto;padding:0 1rem">${escapeHtml(llmsTxt())}</pre></noscript>`),
  },
})

// content/blog/*.md: `virtual:posts` for the app, plus one real page per post in the build.
const PAPER = 'research/a-portfolio-that-learns.html'
const paper = () => readFileSync(new URL('research/paper.html', import.meta.url), 'utf8')
const blog = () => ({
  name: 'blog',
  enforce: 'post',
  resolveId: (id) => (id === 'virtual:posts' ? '\0posts' : null),
  load(id) {
    if (id !== '\0posts') return
    const posts = loadPosts()
    for (const p of posts) this.addWatchFile(fileURLToPath(new URL(`${p.slug}.md`, POSTS_DIR)))
    return `export default ${JSON.stringify(posts)}`
  },
  configureServer(server) {
    server.middlewares.use(`/${PAPER}`, (_, res) => { res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(paper()) })
  },
  generateBundle(_, bundle) {
    this.emitFile({ type: 'asset', fileName: PAPER, source: paper() })
    const posts = loadPosts()
    for (const [fileName, source] of Object.entries({ ...blogPages(String(bundle['index.html'].source), posts), 'blog/rss.xml': rss(posts) })) {
      this.emitFile({ type: 'asset', fileName, source })
    }
    const urls = ['/blog', ...posts.map((p) => `/blog/${p.slug}`)]
    bundle['sitemap.xml'].source = bundle['sitemap.xml'].source.replace('</urlset>', `${urls.map((u) => `<url><loc>${SITE}${u}</loc></url>`).join('')}</urlset>`)
    bundle['llms.txt'].source += `\n## Blog\n\n${posts.map((p) => `- [${p.title}](${SITE}/blog/${p.slug}): ${p.description}`).join('\n')}\n`
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), agentReadable(), blog(), { name: 'local-api', configureServer: localApi, configurePreviewServer: localApi }],
})
