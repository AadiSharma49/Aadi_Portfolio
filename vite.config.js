import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { agentFiles, jsonLd, llmsTxt } from './src/agent/formats.js'

const TYPES = { json: 'application/json', xml: 'application/xml', txt: 'text/plain' }
const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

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

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), agentReadable()],
})
