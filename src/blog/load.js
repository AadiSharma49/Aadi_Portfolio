// Reads content/blog/*.md at build time. Runs in Node only.
import { readFileSync, readdirSync } from 'node:fs'
import { marked } from 'marked'

export const POSTS_DIR = new URL('../../content/blog/', import.meta.url)
const NEEDED = ['title', 'date', 'description', 'short']

export function parsePost(slug, source) {
  const [, head, body] = source.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? []
  if (!head) throw new Error(`${slug}: the file must start with a --- block`)
  const meta = Object.fromEntries(head.split('\n').filter(Boolean).map((l) => {
    const cut = l.indexOf(':')
    return [l.slice(0, cut).trim(), l.slice(cut + 1).trim()]
  }))
  for (const k of NEEDED) if (!meta[k]) throw new Error(`${slug}: "${k}" is missing`)
  if (!/^\d{4}-\d\d-\d\d$/.test(meta.date)) throw new Error(`${slug}: write the date like 2026-12-23`)
  const words = body.replace(/```[\s\S]*?```/g, ' ').split(/\s+/).filter(Boolean).length
  // A line like ::network:: becomes something to play with.
  // Headings get an id, so the list of contents can link to them.
  const heads = []
  const html = (text) => marked.parse(text).replace(/<h2>(.*?)<\/h2>/g, (_, inner) => {
    const plain = inner.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    const id = plain.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `part-${heads.length + 1}`
    heads.push({ id, text: plain })
    return `<h2 id="${id}">${inner}</h2>`
  })
  const parts = body.split(/^::(\w+)::$/m).map((text, i) => (i % 2 ? { play: text } : { html: html(text) }))
  if (meta.data) meta.data = JSON.parse(meta.data)
  return { slug, ...meta, auto: meta.auto === 'true', minutes: Math.max(1, Math.round(words / 220)), heads, parts }
}

/** Newest first. A post with `draft: true` is left out. */
export const loadPosts = () =>
  readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith('.md'))
    .map((f) => parsePost(f.slice(0, -3), readFileSync(new URL(f, POSTS_DIR), 'utf8')))
    .filter((p) => p.draft !== 'true')
    .sort((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug))
