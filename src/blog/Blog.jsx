import { useEffect, useState } from 'react'
import { motion, useScroll } from 'framer-motion'
import posts from 'virtual:posts'
import '../styles/blog.css'
import { person } from '../data/profile.js'
import { startKeyClicks } from '../lib/keyclick.js'
import { hideWhileScrolling } from '../lib/hideWhileScrolling.js'
import { Bar, CopyButton, niceDate } from '../lib/ui.jsx'
import McpNetwork from '../views/McpNetwork.jsx'
import Cover from './Cover.jsx'
import Generations from './Generations.jsx'
import Learner from './Learner.jsx'
import Week from './Week.jsx'

const PLAY = { generations: Generations, network: McpNetwork, learner: Learner, week: Week }

const Meta = ({ p }) => <p className="post-meta"><time dateTime={p.date}>{niceDate(p.date)}</time>, {p.minutes} min read</p>

const Row = ({ p }) => (
  <article className="post-row">
    <Meta p={p} />
    <div><h2><a href={`/blog/${p.slug}`}>{p.title}</a></h2><p>{p.description}</p></div>
    <Cover post={p} />
  </article>
)

function Index() {
  const [first, ...rest] = posts.filter((p) => !p.auto)
  const auto = posts.filter((p) => p.auto)
  const Play = PLAY[first?.parts.find((x) => x.play)?.play]
  return (
    <main className="blog-index">
      <header>
        <h1>Blog</h1>
        <p>Things I built and what broke while I was building them. Every post has something you can play with.</p>
      </header>
      {first && (
        <article className="first-post">
          {Play && <Play />}
          <div>
            <Meta p={first} />
            <h2><a href={`/blog/${first.slug}`}>{first.title}</a></h2>
            <p>{first.description}</p>
            <a className="btn" href={`/blog/${first.slug}`} aria-label={`Read it: ${first.title}`}>Read it</a>
          </div>
        </article>
      )}
      {rest.map((p) => <Row key={p.slug} p={p} />)}
      {auto.length > 0 && (
        <section className="auto-posts">
          <h2>Written by the site</h2>
          <p>Every week it looks at what I pushed to GitHub and writes it down by itself.</p>
          {auto.map((p) => <Row key={p.slug} p={p} />)}
        </section>
      )}
    </main>
  )
}

/** The headings of a post. The one being read is marked. */
function Contents({ heads }) {
  const [at, setAt] = useState(null)
  useEffect(() => {
    const look = () => setAt(heads.filter((h) => (document.getElementById(h.id)?.getBoundingClientRect().top ?? Infinity) < window.innerHeight / 3).at(-1)?.id ?? null)
    look()
    window.addEventListener('scroll', look, { passive: true })
    return () => window.removeEventListener('scroll', look)
  }, [heads])
  return (
    <nav className="contents" aria-label="In this post">
      <ol>{heads.map((h) => <li key={h.id}><a href={`#${h.id}`} aria-current={at === h.id || undefined}>{h.text}</a></li>)}</ol>
    </nav>
  )
}

function Post({ p }) {
  const [quick, setQuick] = useState(false)
  const { scrollYProgress } = useScroll()
  const next = posts[(posts.indexOf(p) + 1) % posts.length]
  return (
    <main className="post">
      <motion.i className="read" aria-hidden="true" style={{ scaleX: scrollYProgress }} />
      <header>
        <Meta p={p} />
        <h1>{p.title}</h1>
        <p>{p.description}</p>
      </header>
      <aside>
        <div className="pace" role="group" aria-label="How much do you want to read?">
          <button type="button" aria-pressed={!quick} onClick={() => setQuick(false)}>Full story, {p.minutes} min</button>
          <button type="button" aria-pressed={quick} onClick={() => setQuick(true)}>I have 20 seconds</button>
        </div>
        {!quick && p.heads.length > 1 && <Contents heads={p.heads} />}
      </aside>
      <div className="post-body">
        {quick ? <div className="prose"><p className="quick">{p.short}</p></div> : p.parts.map((part, i) => {
          if (part.html) return <div key={i} className="prose" dangerouslySetInnerHTML={{ __html: part.html }} />
          const Play = PLAY[part.play]
          return <div key={i} className="play"><Play data={p.data} /></div>
        })}
        <div className="post-end">
          <p>Found a mistake or have a question? <a href={`mailto:${person.email}?subject=${encodeURIComponent(p.title)}`}>Email me</a>.</p>
          <CopyButton text={`${window.location.origin}/blog/${p.slug}`} label="Copy the link" />
        </div>
      </div>
      {next !== p && <footer><h2>Read next</h2><Row p={next} /></footer>}
    </main>
  )
}

export default function Blog() {
  const slug = window.location.pathname.replace(/^\/blog\/?|\/$/g, '')
  const post = posts.find((p) => p.slug === slug)
  useEffect(startKeyClicks, [])
  useEffect(hideWhileScrolling, [])
  useEffect(() => { document.documentElement.dataset.view = 'blog' }, [])
  useEffect(() => { document.title = post ? post.title : `Blog, ${person.name}` }, [post])
  return (
    <div className="site blog">
      <Bar current="Blog" links={['Work', 'Experience', 'Skills', 'Contact']} />
      {post ? <Post key={slug} p={post} /> : slug ? <main className="blog-index"><header><h1>No such post</h1><p>Maybe it moved. <a href="/blog">See all posts</a>.</p></header></main> : <Index />}
    </div>
  )
}
