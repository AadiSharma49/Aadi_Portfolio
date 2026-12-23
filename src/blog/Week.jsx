import { useState } from 'react'

const DAY = 86_400_000
const label = (d) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', timeZone: 'UTC' })

/** One week: a column per day, a square per commit. Pick a project to see only its squares. */
export default function Week({ data }) {
  const [only, setOnly] = useState(null)
  const days = Array.from({ length: Math.round((Date.parse(data.until) - Date.parse(data.from)) / DAY) + 1 }, (_, i) => new Date(Date.parse(data.from) + i * DAY).toISOString().slice(0, 10))
  const rows = [...data.work, ...(data.merged.length ? [{ name: 'Merged elsewhere', days: data.merged }] : [])]
  return (
    <figure className="week">
      <div className="week-pick" role="group" aria-label="Show one project">
        <button type="button" aria-pressed={!only} onClick={() => setOnly(null)}>Everything</button>
        {rows.map((r) => <button key={r.name} type="button" aria-pressed={only === r.name} onClick={() => setOnly(r.name)}>{r.name}, {r.days.length}</button>)}
      </div>
      <ol>
        {days.map((d) => (
          <li key={d}>
            <div>{rows.flatMap((r, i) => r.days.filter((x) => x === d).map((_, n) => <i key={r.name + n} data-row={i % 4} data-dim={(only && only !== r.name) || undefined} title={r.name} />))}</div>
            <span>{label(d)}</span>
            <b>{rows.filter((r) => !only || only === r.name).reduce((n, r) => n + r.days.filter((x) => x === d).length, 0)}</b>
          </li>
        ))}
      </ol>
    </figure>
  )
}
