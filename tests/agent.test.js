import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { agentFiles, bitsSource, fromBits, profileBits, skillMatrix } from '../src/agent/formats.js'
import { handleRpc, matchSkills } from '../src/agent/mcp.js'
import { person, projects, skills } from '../src/data/profile.js'
import live from '../src/data/live.js'
import handler from '../api/mcp.js'

const rpc = (method, params, id = 1) => handleRpc({ jsonrpc: '2.0', id, method, params })

test('every stack entry is a known skill, and skill ids are unique', () => {
  const ids = skills.map((s) => s.id)
  assert.equal(new Set(ids).size, ids.length)
  for (const p of projects) for (const s of p.stack) assert.ok(ids.includes(s), `${p.id}: ${s}`)
})

test('every image and file the profile names exists', () => {
  const files = [person.resume, '/og.png', '/mark.svg', '/media/orbit.mp4', '/media/orbit.webp', '/media/cities.mp4', '/media/cities.webp', '/space/stars.svg', '/media/key-1.wav', '/media/key-2.wav', '/media/key-3.wav', ...projects.flatMap((p) => [p.image, p.phone, p.icon])]
  for (const f of files) assert.ok(existsSync(new URL(`../public${f}`, import.meta.url)), f)
})

test('live data covers every project', () => {
  for (const p of projects) assert.equal(typeof live.projects[p.id]?.up, 'boolean')
  assert.match(live.checked, /^\d{4}-\d\d-\d\d$/)
})

test('matrix bits agree with the project stacks', () => {
  const { columns, rows } = skillMatrix()
  rows.forEach((r, i) => {
    assert.equal(r.bits.length, columns.length)
    assert.equal(r.bits.reduce((a, b) => a + b), projects[i].stack.length)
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
  assert.deepEqual(rpc('tools/list').result.tools.map((t) => t.name), ['get_profile', 'get_project', 'match_skills'])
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
  assert.deepEqual(results[0].projects, ['Mnemo', 'Kinfold'])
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
