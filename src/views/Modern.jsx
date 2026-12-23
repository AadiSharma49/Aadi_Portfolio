import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import '../styles/modern.css'
import { SITE, experience, person, projects, skillGroups, skillName } from '../data/profile.js'
import live from '../data/live.js'
import { CopyButton, EditionSwitch, Mark, Toggles, niceDate, useMedia } from '../lib/ui.jsx'
import Footage from '../lib/Footage.jsx'
import Flight from '../lib/Flight.jsx'
import Scene from '../lib/Scene.jsx'
import { Logo } from '../lib/logos.jsx'
import ContactForm from './ContactForm.jsx'
import Latest from '../blog/Latest.jsx'
import McpNetwork from './McpNetwork.jsx'

const loadMark = () => import('../lib/mark3d.js').then((m) => m.mountMark)
const LAST = projects.length - 1
const repoUrl = (p) => `${person.links.github}/${p.repo}`
const latest = [...projects].sort((a, b) => (live.projects[b.id].pushed ?? '').localeCompare(live.projects[a.id].pushed ?? ''))[0]
const online = projects.filter((p) => live.projects[p.id].up).length
const mcpCommand = `claude mcp add --transport http aaditya ${SITE}/api/mcp`

function Nav({ view, onView }) {
  return (
    <header className="nav">
      <a className="nav-mark" href="#top" aria-label="Aaditya Sharma, back to top"><Mark /></a>
      <nav aria-label="Sections">
        {['Work', 'Education', 'Experience', 'Skills', 'Agents', 'Contact'].map((s) => <a key={s} href={`#${s.toLowerCase()}`}>{s}</a>)}
        <a href="/blog">Blog</a>
      </nav>
      <EditionSwitch view={view} onView={onView} />
      <Toggles />
    </header>
  )
}

function Hero({ onView, video, onVideo }) {
  const [first, last] = person.name.split(' ')
  return (
    <section className="hero" id="top">
      <Footage clip="orbit" paused={!video} />
      <Scene className="mark-stage" load={loadMark}><Mark /></Scene>
      <div className="hero-text">
        <h1><span>{first}</span> <span>{last}</span></h1>
        <p className="hero-line">{person.headline}</p>
        <p className="hero-sum">{person.summary}</p>
        <div className="actions">
          <a className="btn" href="#work">See what I made</a>
          <a className="btn ghost" href={person.resume} target="_blank" rel="noreferrer">My CV</a>
        </div>
        <p className="hero-note">
          The writing on that A is my profile in binary.{' '}
          <button type="button" onClick={() => onView('machine')}>Read it</button>{' '}
          <button type="button" className="video-toggle" onClick={onVideo}>{video ? 'Pause the video' : 'Play the video'}</button>
        </p>
      </div>
      <dl className="facts">
        <div><dt>Last thing I pushed</dt><dd>{latest.name}, {niceDate(live.projects[latest.id].pushed)}</dd></div>
        <div><dt>Projects online now</dt><dd>{online} of {projects.length}</dd></div>
        <div><dt>PRs merged in other repos</dt><dd>{live.merged.count}</dd></div>
        <div><dt>Last checked</dt><dd>{niceDate(live.checked)}</dd></div>
      </dl>
    </section>
  )
}

function ProjectText({ p }) {
  return (
    <div className="p-text">
      <p className="p-kind">{p.kind}<span className="p-status">{p.status}</span></p>
      <h3>{p.name}</h3>
      <p className="p-line">{p.line}</p>
      <p>{p.description}</p>
      <ul className="p-points">{p.points.map((t) => <li key={t}>{t}</li>)}</ul>
      <ul className="p-stack" aria-label="Built with">
        {p.stack.map((id) => <li key={id}><Logo id={id} mono />{skillName(id)}</li>)}
      </ul>
      <div className="actions">
        <a className="btn" href={p.url} target="_blank" rel="noreferrer">Open {p.name}</a>
        <a className="btn ghost" href={repoUrl(p)} target="_blank" rel="noreferrer">Source</a>
      </div>
    </div>
  )
}

const ProjectImage = ({ p, eager }) => (
  <div className="p-image">
    <div className="window">
      <div className="window-bar" aria-hidden="true"><i /><i /><i /><span>{p.url.replace(/^https:\/\/|\/$/g, '')}</span></div>
      <img src={p.image} width="1600" height="749" alt={`${p.name} home page on a computer`} loading={eager ? 'eager' : 'lazy'} />
    </div>
    <img className="phone" src={p.phone} width="520" height="1125" alt={`${p.name} on a phone`} loading={eager ? 'eager' : 'lazy'} />
  </div>
)

// Holds each project still for a while, then moves to the next.
const settle = (x) => {
  const n = Math.floor(x)
  const f = Math.min(Math.max((x - n - 0.3) / 0.4, 0), 1)
  return n + f * f * (3 - 2 * f)
}

// Each project gets a planet in its own colour.
const PLANET = { mnemo: '#5468ad', preflight: '#d0691d', kinfold: '#c9a27a', sentinel: '#e39a2b', popsync: '#7a63f2' }

function Slide({ p, i, progress, active }) {
  // d is 0 when this project is centred, +1 when it is next, -1 when it has passed.
  const d = useTransform(progress, (v) => i - settle(v * LAST))
  // Images travel along one slope of the mark, text along the other.
  const imgX = useTransform(d, (v) => `${v * -46}vh`)
  const imgY = useTransform(d, (v) => `${v * 92}vh`)
  const turnY = useTransform(d, (v) => -13 + v * 34)
  const turnZ = useTransform(d, (v) => v * -9)
  const txtX = useTransform(d, (v) => `${v * 22}vh`)
  const txtY = useTransform(d, (v) => `${v * 44}vh`)
  // The planet is further away, so it moves less.
  const farX = useTransform(d, (v) => `${v * -26}vh`)
  const farY = useTransform(d, (v) => `${v * 70}vh`)
  const seen = useTransform(d, (v) => (Math.abs(v) < 1.35 ? 'visible' : 'hidden'))
  const fade = useTransform(d, (v) => Math.max(0, 1 - Math.abs(v) * 2.1))
  return (
    <motion.article className="slide" inert={active ? undefined : ''} style={{ visibility: seen }}>
      <motion.div className="planet" aria-hidden="true" style={{ x: farX, y: farY, '--planet': PLANET[p.id] }} />
      <motion.div className="slide-text" style={{ x: txtX, y: txtY, opacity: fade }}><ProjectText p={p} /></motion.div>
      <motion.div className="slide-image" style={{ x: imgX, y: imgY, rotateY: turnY, rotateZ: turnZ, rotateX: 5, transformPerspective: 1700 }}>
        <ProjectImage p={p} eager={i < 2} />
      </motion.div>
    </motion.article>
  )
}

// Works like the Mac Dock: icons grow as the pointer gets close.
function DockIcon({ p, pointer, active, onClick }) {
  const ref = useRef(null)
  const size = useSpring(useTransform(pointer, (x) => {
    const box = ref.current?.getBoundingClientRect()
    const away = box ? Math.abs(x - box.left - box.width / 2) : Infinity
    return 44 + 26 * Math.max(0, 1 - away / 130)
  }), { stiffness: 320, damping: 24, mass: 0.4 })
  return (
    <li>
      <motion.button ref={ref} type="button" style={{ width: size, height: size }} aria-label={p.name} aria-current={active || undefined} onClick={onClick}>
        <img src={p.icon} alt="" width="160" height="160" />
        <span aria-hidden="true">{p.name}</span>
      </motion.button>
    </li>
  )
}

function Dock({ active, onPick }) {
  const pointer = useMotionValue(Infinity)
  return (
    <ol className="dock" aria-label="Projects" onPointerMove={(e) => e.pointerType === 'mouse' && pointer.set(e.clientX)} onPointerLeave={() => pointer.set(Infinity)}>
      {projects.map((p, i) => <DockIcon key={p.id} p={p} pointer={pointer} active={i === active} onClick={() => onPick(i)} />)}
    </ol>
  )
}

function WorkStage({ scrollTo }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const [active, setActive] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', (v) => setActive(Math.round(settle(v * LAST))))

  const near = useTransform(scrollYProgress, (v) => `${v * -60}vh`)
  const far = useTransform(scrollYProgress, (v) => `${v * -22}vh`)

  const jump = (i) => {
    const el = ref.current
    const top = el.getBoundingClientRect().top + window.scrollY
    scrollTo(top + (i / LAST) * (el.offsetHeight - window.innerHeight))
  }
  return (
    <div className="stage" ref={ref} style={{ height: `${projects.length * 115}vh` }}>
      <div className="stage-view">
        <motion.div className="stars" aria-hidden="true" style={{ y: far }} />
        <motion.div className="stars near" aria-hidden="true" style={{ y: near }} />
        {projects.map((p, i) => <Slide key={p.id} p={p} i={i} progress={scrollYProgress} active={i === active} />)}
        <Dock active={active} onPick={jump} />
      </div>
    </div>
  )
}

function Work({ scrollTo }) {
  const staged = useMedia('(min-width: 1000px) and (min-height: 660px) and (prefers-reduced-motion: no-preference)')
  return (
    <section className="work cut sky-tile" id="work" aria-labelledby="work-h">
      <h2 id="work-h" className={staged ? 'sr-only' : undefined}>Work</h2>
      {staged ? <WorkStage scrollTo={scrollTo} /> : (
        <div className="stack">{projects.map((p) => <article key={p.id}><ProjectImage p={p} /><ProjectText p={p} /></article>)}</div>
      )}
    </section>
  )
}

// Slides into place along the slope. Text stays readable the whole time.
const Rise = ({ children, ...props }) => (
  <motion.div initial={{ x: -26, y: 52 }} whileInView={{ x: 0, y: 0 }} viewport={{ once: true, margin: '0px 0px -8% 0px' }}
    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} {...props}>{children}</motion.div>
)

function Education() {
  return (
    <section className="study cut sky-tile" id="education" aria-labelledby="edu-h">
      <h2 id="edu-h">Where I’ve studied</h2>
      <Flight />
    </section>
  )
}

function Experience() {
  return (
    <section className="experience sky-tile" id="experience" aria-labelledby="exp-h">
      <h2 id="exp-h">Where I’ve worked</h2>
      <div className="jobs">
        {experience.map((e) => (
          <Rise key={e.org} className="job">
            <p className="when"><span>{e.from}</span> <span>to {e.to}</span></p>
            <div><h3>{e.org}</h3><p className="role">{e.role}</p></div>
            <ul>{e.points.map((t) => <li key={t}>{t}</li>)}</ul>
          </Rise>
        ))}
      </div>
      <div className="columns">
        <div>
          <h3>My PRs that got merged</h3>
          <ul className="links">
            {live.merged.items.map((m) => (
              <li key={m.url}><a href={m.url} target="_blank" rel="noreferrer">{m.title}</a><span>{m.repo}, {niceDate(m.merged)}</span></li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Other things on my GitHub</h3>
          <ul className="links">
            {live.more.map((r) => <li key={r.url}><a href={r.url} target="_blank" rel="noreferrer">{r.name}</a><span>{r.description}</span></li>)}
          </ul>
        </div>
      </div>
    </section>
  )
}

function Skills() {
  const [picked, setPicked] = useState(null)
  const stack = projects.find((p) => p.id === picked)?.stack
  return (
    <section className="skills sky-tile" id="skills" aria-labelledby="skills-h">
      <h2 id="skills-h">What I use</h2>
      <div className="filter" role="group" aria-label="Show the tools behind a project">
        <span>Show the tools behind</span>
        <button type="button" aria-pressed={!picked} onClick={() => setPicked(null)}>Everything</button>
        {projects.map((p) => <button key={p.id} type="button" aria-pressed={picked === p.id} onClick={() => setPicked(p.id)}>{p.name}</button>)}
      </div>
      {skillGroups.map((g) => (
        <div className="skill-row" key={g.name}>
          <h3>{g.name}</h3>
          <ul>{g.skills.map((s) => <li key={s.id} data-dim={stack ? !stack.includes(s.id) : undefined}><Logo id={s.id} /><span>{s.name}</span></li>)}</ul>
        </div>
      ))}
    </section>
  )
}

function Agents({ onView, video }) {
  return (
    <section className="agents cut" id="agents" aria-labelledby="agents-h">
      <Footage clip="cities" paused={!video} />
      <div>
        <h2 id="agents-h">Ask your agent about me</h2>
        <p>Hiring and don’t want to read all this? The site has its own MCP server. Connect Claude Code or Cursor and ask if I fit the role. It answers from my real projects and jobs, and if I don’t have a skill it tells you. Try it below: that’s the real server.</p>
        <div className="command"><code>{mcpCommand}</code><CopyButton text={mcpCommand} /></div>
        <p>No MCP? Paste <a href="/llms.txt">llms.txt</a> into any chatbot. There’s also <a href="/profile.json">profile.json</a>, and my skills as 0s and 1s in <a href="/skills-matrix.json">skills-matrix.json</a>.</p>
        <button type="button" className="btn" onClick={() => onView('machine')}>See the machine version</button>
      </div>
      <McpNetwork />
    </section>
  )
}

function Contact() {
  const { github, linkedin, x, instagram } = person.links
  return (
    <footer className="contact cut sky-tile" id="contact">
      <div>
        <h2>Say hi</h2>
        <p className="mail"><a href={`mailto:${person.email}`}>{person.email}</a></p>
        <p>{person.location}</p>
        <ul className="social">
          {[['GitHub', github], ['LinkedIn', linkedin], ['X', x], ['Instagram', instagram], ['CV (PDF)', person.resume]].map(([n, u]) => (
            <li key={n}><a href={u} target="_blank" rel="noreferrer">{n}</a></li>
          ))}
        </ul>
      </div>
      <ContactForm />
      <p className="colophon">This site updates itself every day from my GitHub, npm and live projects. Last change: {niceDate(live.checked)}.</p>
    </footer>
  )
}

export default function Modern({ view, onView }) {
  const still = useMedia('(prefers-reduced-motion: reduce)')
  const [video, setVideo] = useState(true)
  const lenisRef = useRef(null)
  useEffect(() => {
    if (still) return
    const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.09 })
    lenisRef.current = lenis
    return () => { lenis.destroy(); lenisRef.current = null }
  }, [still])
  const scrollTo = (top) => (lenisRef.current ? lenisRef.current.scrollTo(top, { duration: 1.4 }) : window.scrollTo(0, top))
  return (
    <div className="modern">
      <Nav view={view} onView={onView} />
      <main>
        <Hero onView={onView} video={video} onVideo={() => setVideo((v) => !v)} />
        <Work scrollTo={scrollTo} />
        <Education />
        <Experience />
        <Skills />
        <section className="writing sky-tile" id="writing" aria-labelledby="writing-h"><h2 id="writing-h">Blog</h2><Latest /></section>
        <Agents onView={onView} video={video} />
      </main>
      <Contact />
    </div>
  )
}
