// Builds the exam from GitHub's curated topic list (github.com/github/explore, CC-BY-4.0). The learner never sees it.
// Run once; the result is committed so the numbers in the paper can be checked: node research/build-exam.mjs
import { writeFile } from 'node:fs/promises'
import { skills } from '../src/data/profile.js'

const OWN = { nextjs: 'nextjs', claudecode: 'claude-code', socketio: 'socket-io', githubactions: 'actions' }
const get = async (u) => { const r = await fetch(u, { signal: AbortSignal.timeout(30_000), headers: { 'user-agent': 'exam-builder' } }); if (!r.ok) throw new Error(`${r.status} ${u}`); return r }
const commit = (await (await get('https://api.github.com/repos/github/explore/commits/main')).json()).sha
const tree = await (await get(`https://api.github.com/repos/github/explore/git/trees/${commit}?recursive=1`)).json()
if (tree.truncated) throw new Error('The topic list came back incomplete')
const topics = tree.tree.map((f) => f.path.match(/^topics\/([^/]+)\/index\.md$/)?.[1]).filter(Boolean)
const mine = new Map(skills.map((s) => [OWN[s.id] ?? s.id, s.id]))
const yes = []
const no = []
const queue = [...topics]
await Promise.all(Array.from({ length: 24 }, async () => {
  for (let t; (t = queue.pop());) {
    const text = await (await get(`https://raw.githubusercontent.com/github/explore/${commit}/topics/${t}/index.md`)).text()
    const names = (text.match(/^aliases:[ \t]*(.*)$/m)?.[1] ?? '').split(',').map((a) => a.trim()).filter(Boolean)
    if (mine.has(t)) yes.push(...names.map((n) => [n, mine.get(t)]))
    else no.push(t, ...names)
  }
}))
yes.sort((a, b) => a.join().localeCompare(b.join()))
await writeFile(new URL('exam.json', import.meta.url), JSON.stringify({ source: 'https://github.com/github/explore', commit, topics: topics.length, yes, no: [...new Set(no)].sort() }, null, 1))
console.log(`${topics.length} topics, ${yes.length} names to know, ${new Set(no).size} traps`)
