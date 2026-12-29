// Turns one of my starred repos into a project for the site. Pure functions, so the tests can check them.

// Stars from before this day don't count, so old experiments stay off the site.
export const SINCE = '2026-12-23'

/** Why a star can't become a project, or null if it can. */
export function problem({ starred_at, repo }, user) {
  if (repo.owner.login.toLowerCase() !== user.toLowerCase()) return 'not mine'
  if (starred_at < SINCE) return `starred before ${SINCE}`
  if (repo.private || repo.fork || repo.archived) return 'private, a fork or archived'
  if (!/^https:\/\/[^\s]+$/.test(repo.homepage ?? '')) return 'no https website link on GitHub'
  return null
}

const PACKAGES = {
  react: 'react', next: 'nextjs', tailwindcss: 'tailwind', electron: 'electron', express: 'express', fastapi: 'fastapi',
  pg: 'postgresql', psycopg: 'postgresql', 'psycopg2-binary': 'postgresql', '@neondatabase/serverless': 'postgresql',
  redis: 'redis', ioredis: 'redis', '@upstash/redis': 'redis', mongodb: 'mongodb', mongoose: 'mongodb', pymongo: 'mongodb',
  prisma: 'prisma', '@prisma/client': 'prisma', firebase: 'firebase', '@supabase/supabase-js': 'supabase',
  'socket.io': 'socketio', 'simple-peer': 'webrtc', '@google/genai': 'gemini', '@google/generative-ai': 'gemini',
  openai: 'openai', '@openrouter/ai-sdk-provider': 'openrouter', '@huggingface/transformers': 'huggingface',
  '@modelcontextprotocol/sdk': 'mcp', pgvector: 'pgvector', '@babel/parser': 'babel',
}
const LANGUAGES = { TypeScript: 'typescript', JavaScript: 'javascript', Python: 'python', 'C++': 'cpp', Dockerfile: 'docker' }

/** Only what the repo really uses. JavaScript under 5% is usually just config files. */
export function stackOf({ languages = {}, packageJson = {}, requirements = '' }) {
  const total = Object.values(languages).reduce((a, b) => a + b, 0) || 1
  const names = [
    ...Object.keys({ ...packageJson.dependencies, ...packageJson.devDependencies }),
    ...requirements.split('\n').map((l) => l.trim().match(/^[\w.-]+/)?.[0].toLowerCase()).filter(Boolean),
  ]
  return [...new Set([
    ...Object.entries(languages).filter(([l, n]) => l === 'Dockerfile' || n / total >= 0.05).map(([l]) => LANGUAGES[l]),
    ...names.map((n) => (Object.hasOwn(PACKAGES, n) ? PACKAGES[n] : null)),
  ].filter(Boolean))]
}

const plain = (s) => s
  .replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/<[^>]*>/g, '')
  .replace(/[*`]|(^|\s)_|_(?=\s|$)/g, '$1').replace(/\s+/g, ' ').trim()
const sentences = (s) => s.split(/(?<=[.!?])\s+/)

/** What the README says it is and what it can do: the first real paragraph, and the first list under a features heading. */
export function readReadme(md = '') {
  const lines = md.replace(/\r/g, '').replace(/```[\s\S]*?(```|$)/g, '').replace(/<!--[\s\S]*?-->/g, '')
  const about = lines.split(/\n\s*\n/).filter((b) => !/^\s*([#>|\-*<]|\d+\.|!\[|\[!)/.test(b)).map(plain).find((t) => t.length >= 40) ?? ''
  const features = lines.split(/^#{1,6}\s+/m).find((s) => /^[^\n]*(features|what it (does|can do)|how it works)/i.test(s)) ?? ''
  const points = [...features.matchAll(/^\s*(?:[-*]|\d+\.)\s+(.+(?:\n {2,}(?![-*\d]).+)*)/gm)].map((m) => plain(m[1])).filter((t) => t.length > 15 && t.length < 260).slice(0, 4)
  return { about, points }
}

// The README title often has the right capitals: "OneTake" for a repo called "onetake".
const nameOf = (repo, readme = '') => {
  const title = plain(readme.match(/^#\s+(.+)$/m)?.[1] ?? '')
  const same = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
  if (title && same(title) === same(repo.name)) return title
  const words = repo.name.replace(/[-_]+/g, ' ').trim()
  return words[0].toUpperCase() + words.slice(1)
}

export function toProject({ repo, readme, ...code }) {
  const { about, points } = readReadme(readme)
  const said = plain(repo.description ?? '')
  const text = about || said
  if (!text) return null
  const id = repo.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  let description = ''
  for (const s of sentences(text)) {
    if (description && description.length + s.length > 340) break
    description = `${description} ${s}`.trim()
  }
  const line = sentences(said || text)[0]
  // Don't say the same sentence twice.
  const rest = description.startsWith(line) ? description.slice(line.length).trim() : description
  return {
    id, name: nameOf(repo, readme), kind: 'New project', status: 'Live',
    line: rest ? line : '',
    description: rest || description, points, stack: stackOf(code), tools: [],
    url: repo.homepage, repo: repo.name,
    image: `/work/auto/${id}.jpg`, phone: `/work/auto/${id}-phone.jpg`, icon: `/work/auto/${id}-icon.png`,
  }
}
