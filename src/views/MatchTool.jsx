import { useMemo, useState } from 'react'
import { matchSkills } from '../agent/mcp.js'

/** The MCP `match_skills` tool, running in the page. */
export default function MatchTool() {
  const [text, setText] = useState('RAG, FastAPI, React, Kubernetes')
  const { matched, of, results } = useMemo(
    () => matchSkills(text.split(/[,\n]/).map((s) => s.trim()).filter(Boolean).slice(0, 12)),
    [text],
  )
  return (
    <div className="match">
      <label htmlFor="match-input">Skills you need, separated by commas</label>
      <input id="match-input" value={text} onChange={(e) => setText(e.target.value)} spellCheck="false" autoComplete="off" />
      <ul aria-live="polite">
        {results.map((r, i) => (
          <li key={i} data-listed={r.listed}>
            <span className="bit" aria-hidden="true">{r.listed ? 1 : 0}</span>
            <b>{r.skill ?? r.query}</b>
            <span>
              {!r.listed ? 'Not listed' : [...r.projects, ...r.experience].join(', ') || 'Listed as a skill, no public project yet'}
            </span>
          </li>
        ))}
      </ul>
      <p className="score">{of ? `${matched} of ${of} listed` : 'Type a skill to check it.'}</p>
    </div>
  )
}
