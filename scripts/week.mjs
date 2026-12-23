// Writes a blog post about the last week from public GitHub activity. No AI: every line is a fact from the API.
// Runs every day in the refresh workflow, and does something only when a week has passed and there is enough to tell.
import { readdir, writeFile } from 'node:fs/promises'
import { projects } from '../src/data/profile.js'
import learned from '../src/data/learned.js'

const USER = 'AadiSharma49'
const DIR = new URL('../content/blog/', import.meta.url)
const headers = { accept: 'application/vnd.github+json', 'user-agent': 'portfolio-refresh', ...(process.env.GITHUB_TOKEN && { authorization: `Bearer ${process.env.GITHUB_TOKEN}` }) }
const get = async (path) => {
  const res = await fetch(`https://api.github.com/${path}`, { headers, signal: AbortSignal.timeout(20_000) })
  if (!res.ok) throw new Error(`${res.status} from ${path}`)
  return res.json()
}
const DAY = 86_400_000
const iso = (ms) => new Date(ms).toISOString().slice(0, 10)
const nice = (d) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })
// Titles come from GitHub, so nothing in them may act as Markdown or HTML.
const safe = (s) => s.replace(/\s+/g, ' ').trim().slice(0, 140).replace(/[\\`*_[\]<>&#|~:]/g, (c) => `&#${c.charCodeAt(0)};`)
// "fix(workspace): adjust layout (#12)" reads better as "Adjust layout".
const plain = (s) => { const t = s.replace(/^\w+(\([^)]*\))?!?:\s*/, '').replace(/\s*\(#\d+\)$/, ''); return safe(t[0].toUpperCase() + t.slice(1)) }
const and = (list) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`)

const today = iso(Date.now())
const last = (await readdir(DIR)).map((f) => f.match(/^week-(\d{4}-\d\d-\d\d)\.md$/)?.[1]).filter(Boolean).sort().at(-1)
if (last && Date.parse(today) - Date.parse(last) < 7 * DAY) { console.log(`The last weekly post is from ${last}. Too early.`); process.exit() }

const from = iso(Date.parse(today) - 7 * DAY)
const until = iso(Date.parse(today) - DAY)
const window = `since=${from}T00:00:00Z&until=${until}T23:59:59Z`
const repos = (await get(`users/${USER}/repos?per_page=100&sort=pushed`)).filter((r) => !r.fork && r.name !== USER && r.pushed_at >= from)
const work = []
for (const r of repos) {
  const commits = (await get(`repos/${r.full_name}/commits?${window}&author=${USER}&per_page=100`)).filter((c) => c.parents.length < 2)
  if (commits.length) work.push({ name: projects.find((p) => p.repo.toLowerCase() === r.name.toLowerCase())?.name ?? r.name.replace(/[-_]+/g, ' '), url: r.html_url, commits: commits.map((c) => ({ day: c.commit.author.date.slice(0, 10), title: c.commit.message.split('\n')[0] })) })
}
work.sort((a, b) => b.commits.length - a.commits.length)
const merged = (await get(`search/issues?q=${encodeURIComponent(`author:${USER} type:pr is:merged merged:${from}..${until} -user:${USER}`)}&per_page=10`)).items
const words = learned.log.filter((l) => l.day >= from && l.day <= today).flatMap((l) => l.added)
const total = work.reduce((n, w) => n + w.commits.length, 0)
if (total < 3 && !merged.length) { console.log(`A quiet week (${total} commits). No post.`); process.exit() }

const names = work.slice(0, 3).map((w) => w.name)
const title = names.length ? `My week in code: ${and(names)}` : 'My week in code'
const count = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`
const facts = [total && count(total, 'commit'), merged.length && `${count(merged.length, 'pull request')} merged in other people's repos`].filter(Boolean).join(' and ')
const data = { from, until, work: work.map((w) => ({ name: w.name, days: w.commits.map((c) => c.day) })), merged: merged.map((m) => m.pull_request.merged_at.slice(0, 10)) }
const post = `---
title: ${title}
date: ${today}
description: ${facts[0].toUpperCase() + facts.slice(1)}, ${nice(from)} to ${nice(until)}. My site wrote this one by itself.
short: ${nice(from)} to ${nice(until)}: ${facts}.${names.length ? ` Most of it went into ${names[0]}.` : ''}
auto: true
data: ${JSON.stringify(data)}
---

My site wrote this post by itself from my public GitHub activity. Every line below is something I pushed between ${nice(from)} and ${nice(until)}.

::week::
${work.map((w) => `
## ${w.name}

${w.commits.slice(0, 6).map((c) => `- ${plain(c.title)}`).join('\n')}
${w.commits.length > 6 ? `\nAnd ${w.commits.length - 6} more. ` : '\n'}[See the code](${w.url})
`).join('')}${merged.length ? `
## Merged in other repos

${merged.map((m) => `- [${plain(m.title)}](${m.html_url}) in ${safe(m.repository_url.split('/').slice(-2).join('/'))}`).join('\n')}
` : ''}${words.length ? `
## What the site learned

${count(words.length, 'new name')} for my skills: ${words.map(safe).join(', ')}. [How it learns](/blog/a-site-that-learns)
` : ''}`
await writeFile(new URL(`week-${today}.md`, DIR), post)
console.log(`Wrote "${title}" (${facts}).`)
