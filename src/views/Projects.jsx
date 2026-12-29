import { useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { person, projects, skillName } from '../data/profile.js'
import { Logo } from '../lib/logos.jsx'

const Out = (props) => <a target="_blank" rel="noreferrer" {...props} />
// Each project's own colour, only used behind its pictures.
const COLOUR = { mnemo: '#5468ad', preflight: '#d0691d', kinfold: '#a9773f', sentinel: '#e39a2b', popsync: '#7a63f2', onetake: '#e8362b' }

// Like the Mac Dock: icons grow as the pointer gets close.
function DockIcon({ p, pointer }) {
  const ref = useRef(null)
  const size = useSpring(useTransform(pointer, (x) => {
    const box = ref.current?.getBoundingClientRect()
    const away = box ? Math.abs(x - box.left - box.width / 2) : Infinity
    return 60 + 32 * Math.max(0, 1 - away / 150)
  }), { stiffness: 320, damping: 24, mass: 0.4 })
  return (
    <li>
      <motion.a ref={ref} href={`#${p.id}`} style={{ width: size, height: size }} aria-label={`Go to ${p.name}`}>
        <img src={p.icon} alt="" width="160" height="160" />
        <span aria-hidden="true">{p.name}</span>
      </motion.a>
    </li>
  )
}

export function Dock() {
  const pointer = useMotionValue(Infinity)
  return (
    <ol className="dock" style={{ '--n': projects.length }} aria-label="My projects" onPointerMove={(e) => e.pointerType === 'mouse' && pointer.set(e.clientX)} onPointerLeave={() => pointer.set(Infinity)}>
      {projects.map((p) => <DockIcon key={p.id} p={p} pointer={pointer} />)}
    </ol>
  )
}

const Project = ({ p, first }) => (
  <article id={p.id} className="project">
    <div className="project-text">
      <h3>{p.name}</h3>
      {p.line && <p className="project-line">{p.line}</p>}
      <p>{p.description}</p>
      <p className="actions"><Out className="btn" href={p.url}>Open {p.name}</Out><Out href={`${person.links.github}/${p.repo}`} aria-label={`Code of ${p.name}`}>Code</Out></p>
      {p.points.length > 0 && <details>
        <summary>How I built it</summary>
        <ul>{p.points.map((t) => <li key={t}>{t}</li>)}</ul>
      </details>}
    </div>
    <figure>
      <Out className="shots" href={p.url} aria-label={`Open ${p.name}`} style={{ '--own': COLOUR[p.id] ?? '#5b6b86' }}>
        <img src={p.image} width="1600" height="749" alt={`${p.name} on a computer`} loading={first ? 'eager' : 'lazy'} />
        <img src={p.phone} width="520" height="1125" alt={`${p.name} on a phone`} loading="lazy" />
      </Out>
      <figcaption>
        <p><span>{p.stack.map(skillName).join(', ')}</span><b>{p.status}</b></p>
        {p.tools.length > 0 && <p className="built-with">Built with {p.tools.map((id) => <span key={id}><Logo id={id} />{skillName(id)}</span>)}</p>}
      </figcaption>
    </figure>
  </article>
)

export default function Projects() {
  return (
    <section id="work" aria-labelledby="work-h">
      <h2 id="work-h">What I’ve built</h2>
      {projects.map((p, i) => <Project key={p.id} p={p} first={!i} />)}
    </section>
  )
}
