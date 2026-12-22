import { useState } from 'react'
import { projects } from '../data/profile.js'
import { skillMatrix } from '../agent/formats.js'

const { columns, rows } = skillMatrix()
const shared = columns.map((_, i) => rows.reduce((n, r) => n + r.bits[i], 0))
const most = Math.max(...shared)

// Angle comes from the column, distance from how many projects share the tool.
const stars = columns.map((name, i) => {
  const a = (i / columns.length) * Math.PI * 2 - Math.PI / 2
  const r = 268 - ((shared[i] - 1) / (most - 1)) * 170
  const cos = Math.cos(a)
  const sin = Math.sin(a)
  return { name, x: cos * r, y: sin * r, tx: cos * 300, ty: sin * 300 + (i % 2 && Math.abs(cos) < 0.55 ? 22 * Math.sign(sin) : 0) + 5, anchor: Math.abs(cos) < 0.2 ? 'middle' : cos > 0 ? 'start' : 'end' }
})
const shapes = rows.map((r) => stars.filter((_, i) => r.bits[i]).map((s) => `${s.x.toFixed(1)},${s.y.toFixed(1)}`).join(' '))

/** The skill matrix drawn as constellations: one star per tool, one shape per project. */
export default function StarChart() {
  const [on, setOn] = useState(0)
  return (
    <div className="chart">
      <div className="tabs" role="group" aria-label="Choose a project">
        {projects.map((p, i) => <button key={p.id} type="button" aria-pressed={i === on} onClick={() => setOn(i)}>{p.name}</button>)}
      </div>
      <svg viewBox="-450 -345 900 690" role="img" aria-label={`${rows[on].project} uses ${columns.filter((_, i) => rows[on].bits[i]).join(', ')}`}>
        {[98, 183, 268].map((r) => <circle key={r} className="ring" r={r} />)}
        {shapes.map((points, i) => <polygon key={i} points={points} data-on={i === on || undefined} />)}
        {stars.map((s, i) => (
          <g key={s.name} data-on={rows[on].bits[i] === 1 || undefined}>
            <circle cx={s.x} cy={s.y} r={2.5 + shared[i] * 1.6} />
            <text x={s.tx} y={s.ty} textAnchor={s.anchor}>{s.name}</text>
          </g>
        ))}
      </svg>
    </div>
  )
}
