import { useState } from 'react'
import '../styles/machine.css'
import { SITE, person } from '../data/profile.js'
import live from '../data/live.js'
import { agentFiles, fromBits, skillMatrix } from '../agent/formats.js'
import { CopyButton, EditionSwitch, Mark, Toggles, niceDate } from '../lib/ui.jsx'
import Sky from '../lib/Sky.jsx'
import StarChart from './StarChart.jsx'
import Latest from '../blog/Latest.jsx'
import McpNetwork from './McpNetwork.jsx'

const matrix = skillMatrix()
const files = agentFiles()
const SHOWN = ['llms.txt', 'profile.json', 'skills-matrix.json', 'profile.bits.txt']
const command = `claude mcp add --transport http aaditya ${SITE}/api/mcp`

export default function Machine({ view, onView }) {
  const [file, setFile] = useState('llms.txt')
  const [spot, setSpot] = useState(null)
  const [decoded, setDecoded] = useState(false)
  const isBits = file === 'profile.bits.txt'
  const body = isBits && decoded ? fromBits(files[file]) : files[file]

  return (
    <div className="machine">
      <Sky />
      <header>
        <Mark /><div><EditionSwitch view={view} onView={onView} /><Toggles /></div>
      </header>
      <main>
        <h1>{person.name}, for machines</h1>
        <p className="intro">Same facts as the other two pages, in formats a program can read. You don’t have to scrape anything.</p>

        <section aria-labelledby="chart-h">
          <h2 id="chart-h">My skills as a star chart</h2>
          <p>Every star is a tool. The closer it is to the middle, the more of my projects use it. Pick a project to see its shape.</p>
          <StarChart />
        </section>

        <section aria-labelledby="matrix-h">
          <h2 id="matrix-h">The same chart in 0s and 1s</h2>
          <p>Rows are projects, columns are tools, and 1 means the project uses it. You can compare a row directly with a job description.</p>
          <div className="matrix-scroll" tabIndex="0" role="region" aria-labelledby="matrix-h">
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
        </section>

        <section aria-labelledby="mcp-h">
          <h2 id="mcp-h">MCP server</h2>
          <p>It has four read-only tools over Streamable HTTP: <code>get_profile</code>, <code>get_project</code>, <code>match_skills</code> and <code>get_improvements</code>.</p>
          <div className="command"><code>{command}</code><CopyButton text={command} /></div>
          <p>This is the server itself. Send it something and watch where the answer comes from:</p>
          <McpNetwork />
        </section>

        <section aria-labelledby="blog-h">
          <h2 id="blog-h">Blog</h2>
          <p>Every post is plain HTML too, and there’s an <a href="/blog/rss.xml">RSS feed</a>.</p>
          <Latest />
        </section>

        <section aria-labelledby="files-h">
          <h2 id="files-h">Files</h2>
          <div className="tabs" role="group" aria-label="Choose a file">
            {SHOWN.map((f) => <button key={f} type="button" aria-pressed={f === file} onClick={() => { setFile(f); setDecoded(false) }}>{f}</button>)}
          </div>
          <div className="file-actions">
            <a href={`/${file}`}>Open /{file}</a>
            {isBits && <button type="button" onClick={() => setDecoded((d) => !d)}>{decoded ? 'Show the bits' : 'Decode to text'}</button>}
            <CopyButton text={body} />
          </div>
          <pre tabIndex="0">{body}</pre>
        </section>
      </main>
      <footer>Last updated {niceDate(live.checked)} by a GitHub Action that runs every day.</footer>
    </div>
  )
}
