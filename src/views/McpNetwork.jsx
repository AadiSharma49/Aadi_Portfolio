import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import '../styles/network.css'
import { experience, projects, skills, usedIn } from '../data/profile.js'
import { handleRpc, matchSkills } from '../agent/mcp.js'
import { niceDate, useMedia } from '../lib/ui.jsx'

const TOOLS = ['match_skills', 'get_project', 'get_profile', 'get_improvements']
const short = (org) => org.split(' ')[0]

// Every link is real: it comes from the same matcher the server uses.
const known = matchSkills(skills.map((s) => s.name)).results
const proof = skills.flatMap((s, i) => [
  ...usedIn(s.id).map((p) => [`p:${p.id}`, `s:${s.id}`]),
  ...known[i].experience.map((org) => [`j:${org}`, `s:${s.id}`]),
])
const LINKS = [['agent', 'server'], ...TOOLS.map((t) => ['server', `t:${t}`]), ...proof]
const key = ([a, b]) => `${a}>${b}`

const spread = (list, prefix, id, stage, label) => list.map((x) => ({ id: `${prefix}:${id(x)}`, stage, label: label(x) }))
const NODES = [
  { id: 'agent', stage: 0, label: 'Your agent' },
  { id: 'server', stage: 1, label: 'MCP server' },
  ...spread(TOOLS, 't', (t) => t, 2, (t) => t),
  ...spread(projects, 'p', (p) => p.id, 3, (p) => p.name),
  ...spread(experience, 'j', (e) => e.org, 3, (e) => short(e.org)),
  ...spread(skills, 's', (s) => s.id, 4, (s) => s.name),
]

/** Places the nodes. `along` runs from the agent to the skills, `across` the other way. */
function layout(tall) {
  const at = {}
  const put = (id, along, across) => { at[id] = tall ? [40 + across * 520, 40 + along * 920] : [70 + along * 1010, 30 + across * 500] }
  put('agent', 0, 0.5)
  put('server', 0.17, 0.5)
  TOOLS.forEach((t, i) => put(`t:${t}`, tall && i === 3 ? 0.27 : 0.34, [0.5, 0.14, 0.86, tall ? 0.2 : 0.32][i]))
  projects.forEach((p, i) => put(`p:${p.id}`, 0.53 + (i % 2) * 0.03, 0.04 + i * (0.92 / Math.max(projects.length - 1, 1))))
  experience.forEach((e, i) => put(`j:${e.org}`, 0.67 + (i % 2) * 0.03, 0.155 + i * 0.23))
  skills.forEach((s, i) => {
    const row = i % 3
    put(`s:${s.id}`, 0.82 + row * 0.085 + Math.sin(i * 2.4) * 0.012, (Math.floor(i / 3) + 0.2 + row * 0.3) / Math.ceil(skills.length / 3))
  })
  return at
}

const curve = ([x1, y1], [x2, y2], tall) => {
  const m = tall ? (y1 + y2) / 2 : (x1 + x2) / 2
  return tall ? `M${x1} ${y1}C${x1} ${m} ${x2} ${m} ${x2} ${y2}` : `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`
}

const skillId = (name) => skills.find((s) => s.name === name)?.id

/** Which links and nodes carried this answer. */
function trace(tool, answer) {
  const links = [['agent', 'server'], ['server', `t:${tool}`]]
  const via = `t:${tool}`
  if (tool === 'match_skills') {
    for (const r of answer.results.filter((x) => x.listed)) {
      const from = [...projects.filter((p) => r.projects.includes(p.name)).map((p) => `p:${p.id}`), ...r.experience.map((org) => `j:${org}`)]
      if (!from.length) links.push([via, `s:${skillId(r.skill)}`])
      for (const f of from) links.push([via, f], [f, `s:${skillId(r.skill)}`])
    }
  } else if (tool === 'get_project') {
    links.push([via, `p:${answer.id}`], ...[...answer.stack, ...(answer.builtWith ?? [])].map((name) => [`p:${answer.id}`, `s:${skillId(name)}`]))
  } else if (tool === 'get_improvements') {
    links.push(...[...new Set(Object.values(answer.names))].map((id) => [via, `s:${id}`]))
  } else {
    links.push(...answer.projects.map((p) => [via, `p:${p.id}`]), ...answer.experience.map((e) => [via, `j:${e.org}`]), ...proof)
  }
  return [...new Map(links.map((l) => [key(l), l])).values()]
}

function inWords(tool, answer) {
  if (tool === 'get_project') return [[answer.name, answer.summary]]
  if (tool === 'get_profile') return [['Everything', `${answer.projects.length} projects, ${answer.experience.length} jobs and open-source roles, ${skills.length} skills.`]]
  if (tool === 'get_improvements') {
    const { day, before, after } = answer.log[0]
    return [['What it learned', Object.keys(answer.names).join(', ')], ['What it refused', `${answer.refused} names that would have been wrong or hardly used.`], ['Its exam', `${before.found} right answers before, ${after.found} after, out of ${after.of}. Last lesson: ${niceDate(day)}.`]]
  }
  return answer.results.map((r) => [r.skill ?? r.query, !r.listed ? 'Not listed. It says so instead of guessing.' : [...r.projects, ...r.experience].join(', ') || 'Listed, but no public project yet.', r.listed])
}

async function ask(tool, args) {
  const request = { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: tool, arguments: args } }
  const began = performance.now()
  let reply
  let live = true
  try {
    const res = await fetch('/api/mcp', {
      method: 'POST', signal: AbortSignal.timeout(12_000), body: JSON.stringify(request),
      headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
    })
    if (!res.ok) throw new Error(res.status)
    reply = await res.json()
  } catch {
    live = false
    reply = handleRpc(request)
  }
  return { tool, request, reply, live, ms: Math.round(performance.now() - began), answer: JSON.parse(reply.result.content[0].text) }
}

const STEP = 0.32

export default function McpNetwork() {
  const tall = useMedia('(max-width: 720px)')
  const still = useMedia('(prefers-reduced-motion: reduce)')
  const [text, setText] = useState('RAG, FastAPI, MongoDB, Kubernetes')
  const [out, setOut] = useState(null)
  const [busy, setBusy] = useState(false)
  const box = useRef(null)
  const turn = useRef(0)

  const send = async (tool, args) => {
    const mine = ++turn.current
    setBusy(true)
    const result = await ask(tool, args)
    if (mine !== turn.current) return // A newer question was asked.
    setOut({ ...result, turn: mine })
    setBusy(false)
  }
  const match = (value) => {
    const list = value.split(/[,\n]/).map((s) => s.trim().slice(0, 80)).filter(Boolean).slice(0, 12)
    if (list.length) send('match_skills', { skills: list })
  }

  // The first question asks itself when the network comes into view.
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      seen.disconnect()
      if (!turn.current) match(text)
    }, { threshold: 0.35 })
    seen.observe(box.current)
    return () => seen.disconnect()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const at = layout(tall)
  const stage = Object.fromEntries(NODES.map((n) => [n.id, n.stage]))
  const lit = out ? trace(out.tool, out.answer) : []
  const on = new Set(lit.flat())
  const few = lit.length < 30
  const wait = (id) => (still ? 0 : stage[id] * STEP)

  return (
    <div className="net" ref={box} data-busy={busy || undefined}>
      <form className="net-ask" onSubmit={(e) => { e.preventDefault(); match(text) }}>
        <label htmlFor="net-input">Ask if I know something</label>
        <div>
          <input id="net-input" value={text} onChange={(e) => setText(e.target.value)} spellCheck="false" autoComplete="off" />
          <button type="submit">Send</button>
        </div>
        <p>
          <button type="button" onClick={() => send('get_project', { id: 'mnemo' })}>Tell me about Mnemo</button>
          <button type="button" onClick={() => send('get_project', { id: 'sentinel' })}>Tell me about Sentinel</button>
          <button type="button" onClick={() => send('get_improvements', {})}>How have you improved?</button>
          <button type="button" onClick={() => send('get_profile', {})}>Show me everything</button>
        </p>
      </form>

      <svg className="net-map" viewBox={tall ? '0 0 600 1000' : '0 0 1160 560'} aria-hidden="true">
        {LINKS.map((l) => <path key={key(l)} className="link" d={curve(at[l[0]], at[l[1]], tall)} />)}
        <g key={out?.turn ?? 0}>
          {lit.map((l) => {
            const d = curve(at[l[0]], at[l[1]], tall)
            const delay = wait(l[0])
            return (
              <g key={key(l)}>
                <motion.path className="live" d={d} initial={still ? false : { pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ pathLength: { duration: STEP, delay, ease: 'linear' }, opacity: { duration: 0.01, delay } }} />
                {!still && few && <path className="packet" d={d} pathLength="100" style={{ animationDelay: `${1.9 + delay}s` }} />}
              </g>
            )
          })}
        </g>
        {NODES.map((n) => {
          const [x, y] = at[n.id]
          const active = on.has(n.id)
          const named = n.stage < 4 || (active && few)
          return (
            <g key={n.id} className={`node s${n.stage}`} data-on={active || undefined} style={{ transitionDelay: active ? `${wait(n.id)}s` : '0s' }}>
              <circle cx={x} cy={y} r={[13, 17, 9, 8, 4.5][n.stage]} />
              {named && <text x={x} y={n.stage === 4 && !tall ? y + 4 : y - [22, 26, 18, 16, 11][n.stage]} dx={n.stage === 4 && !tall ? 11 : 0} textAnchor={n.stage === 4 && !tall ? 'start' : 'middle'}>{n.label}</text>}
            </g>
          )
        })}
      </svg>

      <div className="net-answer">
        <dl aria-live="polite">
          {out && inWords(out.tool, out.answer).map(([what, said, listed], i) => <div key={i} data-listed={listed}><dt>{what}</dt><dd>{said}</dd></div>)}
        </dl>
        {out && (
          <p className="net-source">
            {out.live ? `Real answer from /api/mcp in ${out.ms} ms.` : 'The server didn’t answer, so this ran in your browser with the same code.'}
          </p>
        )}
        {out && (
          <details>
            <summary>See the raw messages</summary>
            <pre tabIndex="0">{`→ ${JSON.stringify(out.request, null, 2)}\n\n← ${JSON.stringify({ ...out.reply, result: out.answer }, null, 2)}`}</pre>
          </details>
        )}
      </div>
    </div>
  )
}
