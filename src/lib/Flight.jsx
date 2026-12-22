import '../styles/flight.css'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { education, experience } from '../data/profile.js'
import live from '../data/live.js'
import { useMedia } from './ui.jsx'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const when = (text) => { const [m, y] = text.split(' '); return Number(y) + MONTHS.indexOf(m) / 12 }
const [year, month, day] = live.checked.split('-').map(Number)
const NOW = year + (month - 1) / 12 + day / 365
const until = (text) => (text === 'Present' ? NOW : when(text) + 1 / 12)

const path = [...education].reverse()
const FIRST = Math.floor(when(path[0].from) * 2) / 2
const GROUND = 270
const x = (t) => 12 + ((t - FIRST) / (NOW - FIRST)) * 940

// Finished courses go up and land. The current one is still climbing.
const flights = path.map((e) => {
  const from = x(when(e.from))
  const to = x(until(e.to))
  const flying = e.to === 'Present'
  const high = flying ? 150 : 40 + (to - from) * 0.3
  return {
    ...e, from, to, flying, tip: flying ? GROUND - high : GROUND,
    d: flying ? `M${from} ${GROUND}Q${from + 8} ${GROUND - high + 10} ${to} ${GROUND - high}` : `M${from} ${GROUND}C${from + (to - from) * 0.12} ${GROUND - high * 1.33} ${to - (to - from) * 0.12} ${GROUND - high * 1.33} ${to} ${GROUND}`,
  }
})
const years = Array.from({ length: Math.floor(NOW) - Math.ceil(FIRST) + 1 }, (_, i) => Math.ceil(FIRST) + i)

/** Education drawn to scale: each arc starts and lands on its real dates. */
export default function Flight() {
  const [on, setOn] = useState(null)
  const still = useMedia('(prefers-reduced-motion: reduce)')
  return (
    <div className="flight" data-pick={on !== null || undefined}>
      <div className="flight-map" aria-hidden="true">
        <svg viewBox="0 0 1000 300">
          <line className="ground" x1="0" x2="1000" y1={GROUND} y2={GROUND} />
          {years.map((y) => <line key={y} className="tick" x1={x(y)} x2={x(y)} y1={GROUND - 5} y2={GROUND + 5} />)}
          {experience.map((e) => <line key={e.org} className="work-bar" x1={x(when(e.from)) + 2} x2={x(until(e.to)) - 2} y1={GROUND + 18} y2={GROUND + 18} />)}
          {flights.map((f, i) => (
            <g key={f.school} data-on={on === i || undefined}>
              <motion.path d={f.d} initial={still ? false : { pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 1.3, delay: i * 0.45, ease: 'easeInOut' }} />
              <circle cx={f.from} cy={GROUND} r="4" />
              <circle className={f.flying ? 'craft' : undefined} cx={f.to} cy={f.tip} r={f.flying ? 11 : 7} />
            </g>
          ))}
        </svg>
        {years.map((y) => <span key={y} style={{ left: `${x(y) / 10}%` }}>{y}</span>)}
      </div>
      <p className="flight-key">Every curve starts and lands on its real dates. The short bars under the line are my internships and open-source work.</p>
      <ol>
        {flights.map((f, i) => (
          <li key={f.school} onPointerEnter={() => setOn(i)} onPointerLeave={() => setOn(null)}>
            <p className="flight-date">{path[i].from} – {path[i].to}</p>
            <h3>{f.school}</h3>
            <p className="flight-title">{f.title}</p>
            <p>{f.note}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
