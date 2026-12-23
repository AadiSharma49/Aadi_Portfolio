import Latest from '../blog/Latest.jsx'
import { useEffect, useRef, useState } from 'react'
import { motion, useMotionTemplate, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { FaHorse } from 'react-icons/fa'
import { FiArrowUpRight, FiGithub, FiLinkedin, FiMail } from 'react-icons/fi'
import '../styles/classic.css'
import { experience, person, projects, skillGroups, skillName } from '../data/profile.js'
import live from '../data/live.js'
import { EditionSwitch, Toggles, niceDate, useMedia } from '../lib/ui.jsx'
import { Logo } from '../lib/logos.jsx'
import Scene from '../lib/Scene.jsx'
import Sky from '../lib/Sky.jsx'
import Flight from '../lib/Flight.jsx'

const loadSphere = () => import('../lib/sphere.js').then((m) => m.mountSphere)
const { github, linkedin } = person.links
const NAV = ['Education', 'About', 'Projects', 'Experience', 'Skills', 'Contact']

const Away = (props) => <a target="_blank" rel="noreferrer" {...props} />

// Rises into place. Content is readable before it moves.
const Rise = ({ delay = 0, ...props }) => (
  <motion.div initial={{ y: 16 }} whileInView={{ y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.5, delay, ease: 'easeOut' }} {...props} />
)

const Section = ({ id, label, title, children }) => (
  <section id={id} aria-labelledby={`${id}-h`}>
    <Rise><p className="label">{label}</p><h2 id={`${id}-h`}>{title}</h2></Rise>
    {children}
  </section>
)

/** Card that tilts toward the pointer with a soft light under it. */
function Card({ p, i }) {
  const still = useMedia('(prefers-reduced-motion: reduce)')
  const x = useMotionValue(50)
  const y = useMotionValue(50)
  const light = useSpring(0, { stiffness: 200, damping: 24 })
  const rotateX = useSpring(0, { stiffness: 220, damping: 22 })
  const rotateY = useSpring(0, { stiffness: 220, damping: 22 })
  const background = useMotionTemplate`radial-gradient(360px circle at ${x}% ${y}%, var(--spot), transparent 65%)`

  const move = (e) => {
    if (e.pointerType !== 'mouse') return
    const box = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - box.left) / box.width
    const py = (e.clientY - box.top) / box.height
    x.set(px * 100)
    y.set(py * 100)
    light.set(1)
    if (!still) { rotateY.set((px - 0.5) * 6); rotateX.set((0.5 - py) * 6) }
  }
  const leave = () => { light.set(0); rotateX.set(0); rotateY.set(0) }

  return (
    <motion.article className="card" onPointerMove={move} onPointerLeave={leave} style={{ rotateX, rotateY, transformPerspective: 1200 }}>
      <motion.div className="card-light" aria-hidden="true" style={{ opacity: light, background }} />
      <img src={p.image} width="1600" height="749" alt={`${p.name} home page`} loading="lazy" />
      <div className="card-body">
        <p className="card-top"><span>{String(i + 1).padStart(2, '0')}</span><span className="pill">{p.status}</span></p>
        <h3>{p.name}</h3>
        <p className="kind">{p.kind}</p>
        <p>{p.description}</p>
        <ul className="tags" aria-label="Built with">{p.stack.map((id) => <li key={id}>{skillName(id)}</li>)}</ul>
        <p className="card-links">
          <Away className="small-btn" href={`${github}/${p.repo}`}><FiGithub aria-hidden="true" />GitHub</Away>
          <Away className="small-btn" href={p.url}>Live demo<FiArrowUpRight aria-hidden="true" /></Away>
        </p>
      </div>
    </motion.article>
  )
}

/** Wide screens only: a small planet travels down the margin as you read. */
function Voyage() {
  const { scrollYProgress } = useScroll()
  const top = useTransform(useSpring(scrollYProgress, { stiffness: 120, damping: 26 }), (v) => `${v * 100}%`)
  return <div className="voyage" aria-hidden="true"><motion.i style={{ top }} /></div>
}

/** Touch screens only: a horse gallops to wherever you tap. */
function TouchHorse() {
  const touch = useMedia('(pointer: coarse) and (prefers-reduced-motion: no-preference)')
  const spring = { stiffness: 60, damping: 14, mass: 0.8 }
  const x = useSpring(0, spring)
  const y = useSpring(0, spring)
  const [run, setRun] = useState({ going: false, right: true })

  useEffect(() => {
    if (!touch) return
    let rest
    x.jump(window.innerWidth - 44)
    y.jump(window.innerHeight - 90)
    const go = (e) => {
      const t = e.touches[0]
      const right = t.clientX > x.get()
      x.set(t.clientX)
      y.set(t.clientY)
      setRun({ going: true, right })
      clearTimeout(rest)
      rest = setTimeout(() => setRun((r) => ({ ...r, going: false })), 1100)
    }
    window.addEventListener('touchstart', go, { passive: true })
    window.addEventListener('touchmove', go, { passive: true })
    return () => { clearTimeout(rest); window.removeEventListener('touchstart', go); window.removeEventListener('touchmove', go) }
  }, [touch, x, y])

  if (!touch) return null
  return (
    <motion.div className="horse" aria-hidden="true" style={{ x, y }}>
      <motion.div animate={run.going ? { y: [0, -7, 0] } : { y: 0 }} transition={run.going ? { duration: 0.32, repeat: Infinity } : { duration: 0.2 }}>
        <FaHorse style={{ transform: `scaleX(${run.right ? -1 : 1})` }} />
      </motion.div>
    </motion.div>
  )
}

/** Mouse only: a ring that trails the pointer and opens over links. */
function CursorRing() {
  const mouse = useMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
  const x = useSpring(-100, { stiffness: 180, damping: 22, mass: 0.6 })
  const y = useSpring(-100, { stiffness: 180, damping: 22, mass: 0.6 })
  const seen = useRef(false)
  const [over, setOver] = useState(false)
  useEffect(() => {
    if (!mouse) return
    const move = (e) => {
      if (!seen.current) { x.jump(e.clientX); y.jump(e.clientY); seen.current = true }
      x.set(e.clientX)
      y.set(e.clientY)
      setOver(!!e.target.closest?.('a, button'))
    }
    window.addEventListener('mousemove', move, { passive: true })
    return () => window.removeEventListener('mousemove', move)
  }, [mouse, x, y])
  return mouse ? <motion.div className="ring" aria-hidden="true" style={{ x, y }} animate={{ scale: over ? 1.5 : 1, opacity: over ? 0.9 : 0.5 }} /> : null
}

export default function Classic({ view, onView }) {
  return (
    <div className="classic">
      <Sky />
      <Voyage />
      <CursorRing />
      <TouchHorse />
      <header className="top">
        <div className="wrap">
          <a className="name" href="#hero">{person.name}</a>
          <nav aria-label="Sections">{NAV.map((n) => <a key={n} href={`#${n.toLowerCase()}`}>{n}</a>)}<a href="/blog">Blog</a></nav>
          <div className="icons">
            <Away href={github} aria-label="GitHub"><FiGithub /></Away>
            <Away href={linkedin} aria-label="LinkedIn"><FiLinkedin /></Away>
            <Toggles />
          </div>
        </div>
      </header>
      <EditionSwitch view={view} onView={onView} />

      <main>
        <section id="hero" className="intro">
          <Scene className="sphere" load={loadSphere} />
          <div className="intro-text">
            <p className="label">{person.role}</p>
            <h1>{person.name}</h1>
            <p className="tagline">{person.headline} {person.summary.split('. ')[0]}.</p>
            <p className="buttons">
              <a className="button solid" href="#projects">See my projects</a>
              <Away className="button" href={person.resume}>CV</Away>
              <Away className="button" href={github}>GitHub</Away>
              <Away className="button" href={linkedin}>LinkedIn</Away>
            </p>
            <a className="mail-link" href={`mailto:${person.email}`}>{person.email}</a>
          </div>
        </section>

        <Section id="education" label="Education" title="Where I've studied.">
          <Flight />
        </Section>

        <Section id="about" label="About" title="A bit about me.">
          <Rise className="about">
            <p>{person.summary.split('. ').slice(1).join('. ')}</p>
            <p>I also fix things in other people’s projects. {live.merged.count} of my pull requests have been merged so far. The latest one is <Away href={live.merged.items[0].url}>{live.merged.items[0].title}</Away> in {live.merged.items[0].repo}.</p>
          </Rise>
        </Section>

        <Section id="projects" label="Projects" title="Things I've built.">
          <div className="cards">{projects.map((p, i) => <Card key={p.id} p={p} i={i} />)}</div>
        </Section>

        <Section id="experience" label="Experience" title="Where I've worked.">
          <ol className="line">
            {experience.map((e) => (
              <li key={e.org}>
                <Rise>
                  <div className="line-head"><h3>{e.role} <span>· {e.org}</span></h3><p className="date">{e.from} – {e.to}</p></div>
                  <ul>{e.points.map((t) => <li key={t}>{t}</li>)}</ul>
                </Rise>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="skills" label="Skills" title="What I use.">
          <div className="three">
            {skillGroups.map((g, i) => (
              <Rise key={g.name} className="box filled" delay={(i % 3) * 0.06}>
                <h3>{g.name}</h3>
                <ul className="tags with-logos">{g.skills.map((s) => <li key={s.id}><Logo id={s.id} />{s.name}</li>)}</ul>
              </Rise>
            ))}
          </div>
        </Section>

        <Section id="writing" label="Blog" title="Things I wrote down.">
          <Latest />
        </Section>
      </main>

      <footer id="contact">
        <p>Got a job, a project or just a question? Write to me.</p>
        <a className="mail-link" href={`mailto:${person.email}`}>{person.email}</a>
        <p className="icons">
          <Away href={github} aria-label="GitHub"><FiGithub /></Away>
          <Away href={linkedin} aria-label="LinkedIn"><FiLinkedin /></Away>
          <a href={`mailto:${person.email}`} aria-label="Email"><FiMail /></a>
        </p>
        <p className="date">Made by me. Last updated {niceDate(live.checked)}.</p>
      </footer>
    </div>
  )
}
