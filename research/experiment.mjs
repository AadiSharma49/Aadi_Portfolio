// The experiment in the paper. Repeat it with: node research/experiment.mjs
import { readFile, writeFile } from 'node:fs/promises'
import { skills } from '../src/data/profile.js'
import { guess, judge, mark, tagOf } from '../src/agent/learn.js'
import { findSkill, norm } from '../src/agent/match.js'
import { half } from './half.mjs'

const read = async (f) => JSON.parse(await readFile(new URL(f, import.meta.url), 'utf8'))
const exam = await read('exam.json')
const { proposals, others } = await read('proposals.json')
const practice = half(exam, 'practice')

// Everything Stack Overflow says, without checks.
const byTag = new Map(skills.map((s) => [tagOf(s.id), s.id]))
const everything = Object.fromEntries(proposals.filter((p) => byTag.has(p.tag)).map((p) => [norm(p.name), byTag.get(p.tag)]))
const { kept, refused, known } = judge(proposals, [...others, ...practice.no])

const matchers = { 'By hand': (q) => findSkill(q), 'Guessing': guess, 'Learned, no checks': (q) => findSkill(q, everything), 'Learned, checked': (q) => findSkill(q, kept) }
const results = Object.fromEntries(['practice', 'sealed'].map((w) => [w, Object.fromEntries(Object.entries(matchers).map(([n, f]) => [n, mark(f, half(exam, w))]))]))
const why = {}
for (const r of refused) { const k = r.why.replace(/\d+ times/, 'a few times').replace(/already means .*/, 'already means something else'); why[k] = (why[k] ?? 0) + 1 }
const out = { exam: { commit: exam.commit, topics: exam.topics }, proposals: proposals.length, known, kept, refusedWhy: why, results }
await writeFile(new URL('results.json', import.meta.url), JSON.stringify(out, null, 1))
for (const [w, r] of Object.entries(results)) { console.log(w); for (const [n, m] of Object.entries(r)) console.log(' ', n.padEnd(20), `${m.found}/${m.of} found`, `${m.falseClaims}/${m.traps} false`, m.wrong.slice(0, 14).join(' ')) }
console.log(proposals.length, 'proposals', known, 'known', Object.keys(kept).length, 'kept', why, Object.keys(kept).join(' '))
