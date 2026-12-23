// Turns the built index.html into one real page per post, so links, search engines and agents
// get the text without running JavaScript. Also writes the RSS feed.
import { SITE, person } from '../data/profile.js'

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const plain = (post) => post.parts.map((p) => p.html ?? '').join('\n')

function page(html, { title, description, path, image, body, data }) {
  const swap = (from, to) => {
    if (!from.test(html)) throw new Error(`index.html has no ${from}`)
    html = html.replace(from, () => to)
  }
  swap(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`)
  for (const [key, value] of [['name="description"', description], ['property="og:title"', title], ['property="og:description"', description], ['property="og:url"', SITE + path], ['property="og:image"', SITE + image]]) {
    swap(new RegExp(`<meta ${key} content="[^"]*" ?/?>`), `<meta ${key} content="${esc(value)}" />`)
  }
  swap(/<meta property="og:type" content="[^"]*" ?\/?>/, '<meta property="og:type" content="article" />')
  swap(/<link rel="canonical" href="[^"]*" ?\/?>/, `<link rel="canonical" href="${SITE}${path}" />`)
  swap(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`)
  swap(/<noscript>[\s\S]*?<\/noscript>/, `<noscript><article style="max-width:70ch;margin:2rem auto;padding:0 1rem">${body}</article></noscript>`)
  return html
}

export function blogPages(html, posts) {
  const author = { '@type': 'Person', name: person.name, url: SITE }
  const list = posts.map((p) => `<li><a href="/blog/${p.slug}">${esc(p.title)}</a>: ${esc(p.description)}</li>`).join('')
  const files = {
    'blog/index.html': page(html, {
      title: `Blog, ${person.name}`, path: '/blog', image: '/og.png',
      description: 'Things I built, what broke, and something to play with in every post.',
      body: `<h1>Blog</h1><ul>${list}</ul>`,
      data: { '@context': 'https://schema.org', '@type': 'Blog', url: `${SITE}/blog`, author },
    }),
  }
  for (const p of posts) {
    files[`blog/${p.slug}/index.html`] = page(html, {
      title: p.title, description: p.description, path: `/blog/${p.slug}`, image: p.cover ?? '/og.png',
      body: `<h1>${esc(p.title)}</h1><p>${p.date}</p>${plain(p)}`,
      data: { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.description, datePublished: p.date, image: SITE + (p.cover ?? '/og.png'), url: `${SITE}/blog/${p.slug}`, author },
    })
  }
  return files
}

export const rss = (posts) => `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${esc(person.name)}</title><link>${SITE}/blog</link><description>Things I built and what broke.</description>
${posts.map((p) => `<item><title>${esc(p.title)}</title><link>${SITE}/blog/${p.slug}</link><guid>${SITE}/blog/${p.slug}</guid><pubDate>${new Date(`${p.date}T00:00:00Z`).toUTCString()}</pubDate><description>${esc(p.description)}</description></item>`).join('\n')}
</channel></rss>
`
