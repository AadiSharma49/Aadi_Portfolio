import { useState } from 'react'
import '../styles/agent.css'
import { SITE, education, experience, person, projects } from '../data/profile.js'
import live from '../data/live.js'
import { agentFiles, fromBits, skillMatrix } from '../agent/formats.js'
import { Bar, CopyButton, niceDate } from '../lib/ui.jsx'
import Latest from '../blog/Latest.jsx'
import McpNetwork from './McpNetwork.jsx'

const matrix = skillMatrix()
const files = agentFiles()
const profile = JSON.parse(files['profile.json'])
const SHOWN = [
  ['llms.txt', 'Everything as plain text. Paste it into any chatbot.'],
  ['profile.json', 'Everything as JSON.'],
  ['skills-matrix.json', 'Which project uses which tool, as 0 and 1.'],
  ['profile.bits.txt', 'My summary as 8-bit text.'],
]
const command = `claude mcp add --transport http aaditya ${SITE}/api/mcp`
const size = (s) => `${(new TextEncoder().encode(s).length / 1024).toFixed(1)} KB`

// Lists of short words go on one line. It is still valid JSON.
const tidy = (value) => JSON.stringify(value, null, 2).replace(/\[\n((?:\s+"[^"\n]{1,24}",?\n)+)\s*\]/g, (_, items) => `[${items.trim().replace(/,\n\s+/g, ', ')}]`)

/** JSON with the keys picked out, so a person can follow it too. */
const Json = ({ value }) => (
  <pre tabIndex="0">{tidy(value).split('\n').map((line, i) => {
    const [, space, key, rest] = line.match(/^(\s*)("[^"]+":)?(.*)$/)
    return <span className="row" key={i} style={{ '--in': `${space.length + 2}ch` }}>{space}{key && <b>{key}</b>}{rest}{'\n'}</span>
  })}</pre>
)

const Record = ({ name, from, value }) => (
  <article className="record">
    <div><h3>{name}</h3><p>{from}</p><CopyButton text={JSON.stringify(value, null, 2)} label="Copy JSON" /></div>
    <Json value={value} />
  </article>
)

// The same project as plain text, the way it stands in llms.txt.
const asText = (p) => files['llms.txt'].split(/\n(?=###? )/).find((part) => part.startsWith(`### ${p.name}:`)).trim()

/** Pick a project and see the exact answer an agent gets for it. */
function Projects() {
  const [id, setId] = useState(projects[0].id)
  const [text, setText] = useState(false)
  const value = profile.projects.find((p) => p.id === id)
  return (
    <div className="browse">
      <ul>
        {projects.map((p) => (
          <li key={p.id}><button type="button" aria-pressed={p.id === id} onClick={() => setId(p.id)}>
            <img src={p.icon} alt="" width="160" height="160" /><span><b>{p.name}</b><span>{p.kind}</span></span>
          </button></li>
        ))}
      </ul>
      <div className="terminal">
        <div>
          <i /><i /><i />
          <span className="as" role="group" aria-label="Format">
            <button type="button" aria-pressed={!text} onClick={() => setText(false)}>JSON</button>
            <button type="button" aria-pressed={text} onClick={() => setText(true)}>Text</button>
          </span>
          <CopyButton key={id + text} text={text ? asText(value) : JSON.stringify(value, null, 2)} label={text ? 'Copy text' : 'Copy JSON'} />
        </div>
        <code>{text ? `grep -A ${asText(value).split('\n').length - 1} "### ${value.name}" llms.txt` : `get_project {"id": "${id}"}`}</code>
        <div className="answer" key={id + text}>{text ? <pre tabIndex="0">{asText(value)}</pre> : <Json value={value} />}</div>
      </div>
    </div>
  )
}

function Matrix() {
  const [spot, setSpot] = useState(null)
  return (
    <div className="matrix" tabIndex="0" role="region" aria-labelledby="skills-h">
      <table onMouseLeave={() => setSpot(null)}>
        <thead><tr><td />{matrix.columns.map((c, x) => <th key={c} scope="col" data-on={spot?.x === x || undefined}><span>{c}</span></th>)}</tr></thead>
        <tbody>
          {matrix.rows.map((r, y) => (
            <tr key={r.project}>
              <th scope="row" data-on={spot?.y === y || undefined}>{r.project}</th>
              {r.bits.map((b, x) => <td key={x} data-bit={b} onMouseEnter={() => setSpot({ x, y })}>{b}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Files() {
  const [file, setFile] = useState('llms.txt')
  const [decoded, setDecoded] = useState(false)
  const isBits = file === 'profile.bits.txt'
  const body = isBits && decoded ? fromBits(files[file]) : files[file]
  return (
    <>
      <div className="pick" role="group" aria-label="Choose a file">
        {SHOWN.map(([f]) => <button key={f} type="button" aria-pressed={f === file} onClick={() => { setFile(f); setDecoded(false) }}>{f}</button>)}
      </div>
      <pre className="file" tabIndex="0">{body}</pre>
      <p className="actions">
        <CopyButton text={body} label={`Copy ${file}`} />
        {isBits && <button type="button" className="copy" onClick={() => setDecoded((d) => !d)}>{decoded ? 'Show the bits' : 'Decode to text'}</button>}
      </p>
    </>
  )
}

export default function Agent({ onView }) {
  return (
    <div className="site agent" id="top">
      <Bar view="agent" onView={onView} links={['Ask', 'Work', 'Experience', 'Education', 'Skills', 'Files']} />
      <main>
        <div className="intro">
          <div>
            <h1>{person.name}, for agents</h1>
            <p>These are the same facts as the human page, in formats a program can read. You don’t have to scrape anything.</p>
            <div className="command"><code>{command}</code><CopyButton text={command} /></div>
          </div>
          <table>
            <caption>Endpoints</caption>
            <tbody>
              {SHOWN.map(([f, what]) => <tr key={f}><td>GET</td><td><a href={`/${f}`}>/{f}</a><span>{what}</span></td><td>{size(files[f])}</td></tr>)}
              <tr><td>POST</td><td>/api/mcp<span>MCP server with four read-only tools.</span></td><td>JSON-RPC</td></tr>
            </tbody>
          </table>
        </div>

        <section id="ask" aria-labelledby="ask-h">
          <h2 id="ask-h">Ask the server</h2>
          <p>This is the real MCP server. Send it something and watch where the answer comes from.</p>
          <McpNetwork />
        </section>

        <section id="work" aria-labelledby="work-h">
          <h2 id="work-h">projects</h2>
          <p>Pick one. This is the exact answer an agent gets when it asks the MCP server about that project.</p>
          <Projects />
        </section>
        <section id="experience" aria-labelledby="experience-h">
          <h2 id="experience-h">experience</h2>
          {experience.map((e, i) => <Record key={e.org} name={e.org} from={`profile.json, experience[${i}]`} value={e} />)}
        </section>
        <section id="education" aria-labelledby="education-h">
          <h2 id="education-h">education</h2>
          <Record name="All three" from="profile.json, education" value={education} />
        </section>
        <section id="skills" aria-labelledby="skills-h">
          <h2 id="skills-h">skills × projects</h2>
          <p>Rows are the {projects.length} projects, columns are tools, and 1 means the project uses it. You can compare a row directly with a job description.</p>
          <Matrix />
        </section>
        <section id="writing" aria-labelledby="writing-h">
          <h2 id="writing-h">blog</h2>
          <p>Every post is plain HTML too, and there’s an <a href="/blog/rss.xml">RSS feed</a>.</p>
          <Latest />
        </section>
        <section id="files" aria-labelledby="files-h"><h2 id="files-h">files</h2><Files /></section>
      </main>
      <footer id="contact"><p>{person.email}</p><p>Last change {niceDate(live.checked)}, by a GitHub Action that runs every hour.</p></footer>
    </div>
  )
}
