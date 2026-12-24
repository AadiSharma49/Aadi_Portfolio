import { useState } from 'react'
import { SITE, experience, person, projects, skillGroups, usedBy } from '../data/profile.js'
import live from '../data/live.js'
import { useMerged } from '../lib/fresh.js'
import { Bar, CopyButton, niceDate } from '../lib/ui.jsx'
import Flight from '../lib/Flight.jsx'
import { Logo } from '../lib/logos.jsx'
import Latest from '../blog/Latest.jsx'
import ContactForm from './ContactForm.jsx'
import Projects, { Dock } from './Projects.jsx'

const { github, linkedin, x, instagram } = person.links
const Out = (props) => <a target="_blank" rel="noreferrer" {...props} />
const lastPush = [...projects].sort((a, b) => (live.projects[b.id].pushed ?? '').localeCompare(live.projects[a.id].pushed ?? ''))[0]
const online = projects.filter((p) => live.projects[p.id].up)
const command = `claude mcp add --transport http aaditya ${SITE}/api/mcp`

function Hero() {
  const merged = useMerged()
  const [pr] = merged.items
  return (
    <>
      <div className="hero">
        <h1>{person.name}</h1>
        <p className="hero-line">{person.headline}</p>
        <p className="hero-sum">{person.summary}</p>
        <p className="actions"><a className="btn" href="#contact">Write to me</a><Out className="btn plain" href={person.resume}>Read my CV</Out></p>
        <Dock />
      </div>
      <dl className="now">
        <div><dt>Latest merge</dt><dd><Out href={pr.url}>{pr.title}</Out><span>{pr.repo}, {niceDate(pr.merged)}</span></dd></div>
        <div><dt>Merged</dt><dd>{merged.count} pull requests in other people’s repos</dd></div>
        <div><dt>Last push</dt><dd>{lastPush.name}, {niceDate(live.projects[lastPush.id].pushed)}</dd></div>
        <div><dt>Online now</dt><dd>{online.length} of {projects.length} projects</dd></div>
      </dl>
    </>
  )
}

function Experience() {
  const merged = useMerged()
  return (
    <section id="experience" aria-labelledby="experience-h">
      <h2 id="experience-h">Where I’ve worked</h2>
      {experience.map((e) => (
        <article key={e.org} className="line">
          <div><h3>{e.org}</h3><p className="role">{e.role}</p><p className="quiet">{e.from} to {e.to}</p></div>
          <ul className="did">{e.points.map((t) => <li key={t}>{t}</li>)}</ul>
        </article>
      ))}
      <div className="line">
        <h3>Pull requests that got merged</h3>
        <ul className="files">{merged.items.map((m) => <li key={m.url}><Out href={m.url}><b>{m.title}</b><span>{m.repo}</span><span>{niceDate(m.merged)}</span></Out></li>)}</ul>
      </div>
      <div className="line">
        <h3>Other things on my GitHub</h3>
        <ul className="files two">{live.more.map((r) => <li key={r.url}><Out href={r.url}><b>{r.name}</b><span>{r.description}</span></Out></li>)}</ul>
      </div>
    </section>
  )
}

function Skills() {
  const [picked, setPicked] = useState(null)
  const project = projects.find((p) => p.id === picked)
  const used = project && usedBy(project)
  return (
    <section id="skills" aria-labelledby="skills-h">
      <h2 id="skills-h">What I use</h2>
      <div className="pick" role="group" aria-label="Show the tools behind a project">
        <button type="button" aria-pressed={!picked} onClick={() => setPicked(null)}>Everything</button>
        {projects.map((p) => <button key={p.id} type="button" aria-pressed={picked === p.id} onClick={() => setPicked(p.id)}>{p.name}</button>)}
      </div>
      {skillGroups.map((g) => (
        <div key={g.name} className="line">
          <h3>{g.name}</h3>
          <ul className="chips">{g.skills.map((s) => <li key={s.id} data-dim={(used && !used.includes(s.id)) || undefined}><Logo id={s.id} />{s.name}</li>)}</ul>
        </div>
      ))}
    </section>
  )
}

export default function Human({ onView }) {
  return (
    <div className="site human" id="top">
      <Bar view="human" onView={onView} links={['Work', 'Experience', 'Education', 'Skills', 'Contact']} />
      <main>
        <Hero />
        <Projects />
        <Experience />
        <section id="education" aria-labelledby="education-h"><h2 id="education-h">Where I’ve studied</h2><Flight /></section>
        <Skills />
        <section id="writing" aria-labelledby="writing-h"><h2 id="writing-h">What I’ve written</h2><Latest /></section>
        <section id="ask" aria-labelledby="ask-h">
          <h2 id="ask-h">Let your agent read this for you</h2>
          <div className="ask">
            <div>
              <p>If you’re hiring and don’t want to read all of this, connect Claude Code or Cursor and ask if I fit the role. It answers from my real projects and jobs. If I don’t have a skill, it tells you.</p>
              <p className="actions"><button type="button" className="btn" onClick={() => onView('agent')}>See what an agent sees</button></p>
            </div>
            <div className="terminal">
              <div><i /><i /><i /><CopyButton text={command} /></div>
              <code>{command}</code>
            </div>
          </div>
        </section>
      </main>
      <footer id="contact">
        <h2>Write to me</h2>
        <div className="reach">
          <p className="mail"><a href={`mailto:${person.email}`}>{person.email}</a></p>
          <p>{person.location}</p>
          <ul>{[['GitHub', github], ['LinkedIn', linkedin], ['X', x], ['Instagram', instagram], ['CV', person.resume]].map(([n, u]) => <li key={n}><Out href={u}>{n}</Out></li>)}</ul>
        </div>
        <ContactForm />
        <p className="quiet end">This site updates itself from my GitHub, npm and live projects. Last change: {niceDate(live.checked)}.</p>
      </footer>
    </div>
  )
}
