import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { agentFiles, bitsSource, fromBits, profileBits, profileJson, skillMatrix } from '../src/agent/formats.js'
import { handleRpc, matchSkills } from '../src/agent/mcp.js'
import { person, projects, skills, usedBy } from '../src/data/profile.js'
import starred from '../src/data/starred.js'
import { problem, readReadme, stackOf, toProject } from '../scripts/star.mjs'
import live from '../src/data/live.js'
import { pickMerged } from '../src/data/merged.js'
import handler from '../api/mcp.js'
import { judge } from '../src/agent/learn.js'
import { findSkill } from '../src/agent/match.js'
import learned from '../src/data/learned.js'
import { receive } from '../src/lib/contact.js'
import { letter, sendWith } from '../src/lib/mail.js'
import { festivalOn } from '../src/lib/festival.js'
import { loadPosts, parsePost } from '../src/blog/load.js'

const rpc = (method, params, id = 1) => handleRpc({ jsonrpc: '2.0', id, method, params })

test('every stack entry is a known skill, and skill ids are unique', () => {
  const ids = skills.map((s) => s.id)
  assert.equal(new Set(ids).size, ids.length)
  for (const p of projects) for (const s of usedBy(p)) assert.ok(ids.includes(s), `${p.id}: ${s}`)
})

test('every image and file the profile names exists', () => {
  const files = [person.resume, '/og.png', '/mark.svg', '/media/key-1.wav', '/media/key-2.wav', '/media/key-3.wav', ...projects.flatMap((p) => [p.image, p.phone, p.icon])]
  for (const f of files) assert.ok(existsSync(new URL(`../public${f}`, import.meta.url)), f)
})

test('a repo I star becomes a project, and other stars do not', () => {
  const repo = { name: 'my-tool', owner: { login: 'AadiSharma49' }, homepage: 'https://my-tool.dev', description: null }
  const star = (r = {}, starred_at = '2026-12-26T00:00:00Z') => problem({ starred_at, repo: { ...repo, ...r } }, 'AadiSharma49')
  assert.equal(star(), null)
  for (const r of [{ owner: { login: 'someone' } }, { homepage: null }, { homepage: 'javascript:alert(1)' }, { fork: true }, { private: true }]) assert.ok(star(r), JSON.stringify(r))
  assert.ok(star({}, '2026-03-19T00:00:00Z'))

  const readme = '# My Tool\n\n[![CI](https://x.y/b.svg)](https://x.y)\n\nIt finds **slow** pages on your [site](https://x.y). It also tells you why.\n\n## Features\n\n- Checks every page in one run\n- Works in GitHub Actions too\n\n## Install\n\n- npm install my-tool please\n'
  const p = toProject({ repo, readme, languages: { TypeScript: 9000, JavaScript: 40, Dockerfile: 5 }, packageJson: { dependencies: { next: '1', constructor: '1' } }, requirements: 'psycopg[binary]==3.2\n# x' })
  assert.deepEqual([p.id, p.name, p.line, p.description], ['my-tool', 'My Tool', 'It finds slow pages on your site.', 'It also tells you why.'])
  assert.deepEqual(p.points, ['Checks every page in one run', 'Works in GitHub Actions too'])
  assert.deepEqual(p.stack, ['typescript', 'docker', 'nextjs', 'postgresql'])
  assert.equal(toProject({ repo, readme: '# My Tool' }), null)
  assert.deepEqual(readReadme(), { about: '', points: [] })
  assert.deepEqual(stackOf({}), [])
})

test('writing a project by hand replaces its automatic version', () => {
  assert.equal(new Set(projects.map((p) => p.repo.toLowerCase())).size, projects.length)
  assert.equal(new Set(projects.map((p) => p.id)).size, projects.length)
  for (const s of starred) assert.ok(projects.some((p) => p.repo === s.repo))
})

test('live data covers every project', () => {
  for (const p of projects) assert.equal(typeof live.projects[p.id]?.up, 'boolean')
  assert.match(live.checked, /^\d{4}-\d\d-\d\d$/)
})

test('the pull request merged last comes first, even if it was opened long ago', () => {
  const pr = (n, merged_at) => ({ title: `PR ${n}`, html_url: `https://github.com/a/b/pull/${n}`, repository_url: 'https://api.github.com/repos/a/b', pull_request: { merged_at } })
  const { count, items } = pickMerged({ total_count: 3, items: [pr(3, '2026-12-01T00:00:00Z'), pr(1, '2026-12-23T18:10:42Z'), pr(2, '2026-12-23T09:00:00Z')] })
  assert.equal(count, 3)
  assert.deepEqual(items.map((i) => i.title), ['PR 1', 'PR 2', 'PR 3'])
  assert.deepEqual(items[0], { title: 'PR 1', repo: 'a/b', url: 'https://github.com/a/b/pull/1', merged: '2026-12-23' })
})

test('matrix bits agree with the project stacks', () => {
  const { columns, rows } = skillMatrix()
  rows.forEach((r, i) => {
    assert.equal(r.bits.length, columns.length)
    assert.equal(r.bits.reduce((a, b) => a + b), usedBy(projects[i]).length)
  })
})

test('binary profile decodes back to the same text', () => {
  assert.equal(fromBits(profileBits()), bitsSource())
})

test('agent files are complete and never contain a phone number', () => {
  const files = agentFiles()
  JSON.parse(files['profile.json'])
  JSON.parse(files['skills-matrix.json'])
  for (const p of projects) assert.ok(files['llms.txt'].includes(p.url))
  for (const body of [files['llms.txt'], files['profile.json']]) assert.doesNotMatch(body, /\b\d{10}\b/)
})

test('MCP: handshake, tool list, ping and notifications', () => {
  assert.equal(rpc('initialize', { protocolVersion: '2025-03-26' }).result.protocolVersion, '2025-03-26')
  assert.equal(rpc('initialize', { protocolVersion: 'nope' }).result.protocolVersion, '2025-06-18')
  assert.deepEqual(rpc('tools/list').result.tools.map((t) => t.name), ['get_profile', 'get_project', 'match_skills', 'get_improvements'])
  assert.deepEqual(rpc('ping').result, {})
  assert.equal(handleRpc({ jsonrpc: '2.0', method: 'notifications/initialized' }), null)
})

test('MCP: errors are reported, not thrown', () => {
  assert.equal(rpc('nope').error.code, -32601)
  assert.equal(rpc('tools/call', { name: 'nope' }).error.code, -32602)
  assert.equal(rpc('tools/call', { name: 'get_project', arguments: { id: 'x' } }).result.isError, true)
  assert.equal(rpc('tools/call', { name: 'match_skills', arguments: { skills: 'React' } }).result.isError, true)
  for (const bad of [null, [], 'x', {}]) assert.equal(handleRpc(bad).error.code, -32600)
})

test('match_skills gives evidence and does not invent skills', () => {
  const { matched, results } = matchSkills(['Postgres', 'node.js', 'C++', 'C', 'Kubernetes', 'java', 'constructor', ''])
  assert.equal(matched, 3)
  assert.deepEqual(results[0].projects, ['OneTake', 'Mnemo', 'Kinfold'])
  assert.deepEqual(results.map((r) => r.listed), [true, true, true, false, false, false, false, false])
  assert.deepEqual(matchSkills(['MongoDB']).results[0].experience, ['Bottomless (agent-duel)'])
})

test('endpoint: methods, malformed JSON and notifications', () => {
  const call = (req) => {
    const out = { headers: {} }
    const res = {
      setHeader: (k, v) => { out.headers[k] = v },
      status(c) { out.status = c; return res },
      json(b) { out.body = b; return res },
      end: () => res,
    }
    handler(req, res)
    return out
  }
  assert.equal(call({ method: 'GET' }).status, 405)
  assert.equal(call({ method: 'OPTIONS' }).status, 204)
  assert.equal(call({ method: 'POST', body: '{' }).status, 400)
  assert.equal(call({ method: 'POST', get body() { throw new Error('Invalid JSON') } }).status, 400)
  assert.equal(call({ method: 'POST', body: { jsonrpc: '2.0', method: 'notifications/initialized' } }).status, 202)
  assert.equal(call({ method: 'POST', body: { jsonrpc: '2.0', id: 7, method: 'ping' } }).body.id, 7)
})

test('blog: every post loads, its images exist, and mistakes are named', () => {
  const posts = loadPosts()
  assert.ok(posts.length)
  for (const p of posts) {
    if (p.cover) assert.ok(existsSync(new URL(`../public${p.cover}`, import.meta.url)), p.cover)
    for (const part of p.parts) if (part.play) assert.ok(['generations', 'network', 'learner', 'week'].includes(part.play), `${p.slug}: ${part.play}`)
  }
  assert.throws(() => parsePost('x', '---\ntitle: Hi\n---\nText'), /x: "date" is missing/)
})

test('learning keeps real names and refuses the rest', () => {
  const p = (name, tag, used = 500) => ({ name, tag, used })
  const { kept, refused } = judge([p('mongo', 'mongodb'), p('mongoo', 'mongodb', 2), p('javascript-dom', 'javascript'), p('java', 'javascript'), p('js', 'typescript'), p('dup', 'react'), p('constructor', 'python')], ['java', 'mongodb'])
  assert.deepEqual(kept, { constructor: 'python', mongo: 'mongodb' })
  assert.deepEqual(refused.map((r) => r.name), ['mongoo', 'javascript-dom', 'java', 'js'])
  assert.equal(findSkill('constructor', {}), null)
  assert.equal(findSkill('C', { c: 'cpp' }), null)
  for (const n of ['Java', 'C', 'Kubernetes', 'ChatGPT']) assert.equal(findSkill(n, learned.names), null)
  assert.equal(rpc('tools/call', { name: 'get_improvements' }).result.isError, undefined)
})

test('festivals start on their day only', () => {
  const on = (y, m, d) => festivalOn(new Date(y, m - 1, d, 12))
  assert.deepEqual([on(2027, 1, 1), on(2027, 1, 26), on(2027, 3, 22), on(2027, 10, 29), on(2027, 12, 25)], ['newyear', 'republic', 'holi', 'diwali', 'christmas'])
  assert.deepEqual([on(2027, 1, 2), on(2027, 3, 21), on(2028, 3, 22), on(2026, 12, 23)], [null, null, null, null])
})

test('AI tools are kept apart from the stack, and agents can ask about them', () => {
  const kinfold = profileJson().projects.find((p) => p.id === 'kinfold')
  assert.deepEqual(kinfold.builtWith, ['Claude Code', 'OpenCode'])
  assert.ok(!kinfold.stack.includes('Claude Code'))
  assert.deepEqual(matchSkills(['Codex']).results[0].projects, ['Preflight', 'Sentinel'])
})

test('contact form: sends good messages, refuses bad ones, and says when sending failed', async () => {
  const good = { name: 'Asha', email: 'asha@example.com', message: 'Hello' }
  const sent = []
  const post = (body, ip = Math.random().toString(), extra) => receive(body, { ip, send: async (m) => { sent.push(m) }, ...extra })
  assert.equal(await post(good), 200)
  assert.deepEqual(sent, [good])
  for (const bad of [null, 'x', {}, { ...good, name: 5 }, { ...good, name: ' ' }, { ...good, email: 'a@b.co,c' }, { ...good, email: 'a@b.co\nBcc: x@y.zz' }, { ...good, message: 'x'.repeat(5001) }, { ...good, trap: 'bot' }]) {
    assert.equal(await post(bad), 400)
  }
  assert.equal(sent.length, 1)
  for (const want of [200, 200, 200, 429]) assert.equal(await post(good, 'same', { now: 1e12 }), want)
  assert.equal(await post(good, 'same', { now: 1e12 + 11 * 60_000 }), 200)
  // Without the password it must fail out loud, so the page shows my email address.
  const { error } = console
  console.error = () => {}
  assert.equal(await receive(good, { ip: 'none', send: sendWith(undefined) }), 502)
  console.error = error
  const mail = letter({ ...good, name: 'A' })
  assert.equal(mail.to, person.email)
  assert.equal(mail.replyTo.address, good.email)
})
