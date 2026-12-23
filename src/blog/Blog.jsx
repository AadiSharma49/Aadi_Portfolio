import { useEffect, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import posts from 'virtual:posts'
import '../styles/blog.css'
import { person } from '../data/profile.js'
import { startKeyClicks } from '../lib/keyclick.js'
import { hideWhileScrolling } from '../lib/hideWhileScrolling.js'
import Sky from '../lib/Sky.jsx'
import { CopyButton, Mark, Toggles, niceDate } from '../lib/ui.jsx'
import McpNetwork from '../views/McpNetwork.jsx'
import Cover from './Cover.jsx'
import Generations from './Generations.jsx'
import Learner from './Learner.jsx'
import Week from './Week.jsx'

const PLAY = { generations: Generations, network: McpNetwork, learner: Learner, week: Week }

const Meta = ({ p }) => <p className="post-meta"><time dateTime={p.date}>{niceDate(p.date)}</time><span>{p.minutes} min read</span></p>

function Index() {
  const [first, ...rest] = posts.filter((p) => !p.auto)
  const auto = posts.filter((p) => p.auto)
  const Play = PLAY[first?.parts.find((x) => x.play)?.play]
  return (
    <main className="blog-index">
      <h1>Blog</h1>
      <p className="lead">Things I built and what broke while I was building them. Every post has something you can play with.</p>
      {first && (
        <article className="first-post">
          {Play && <Play />}
          <h2><a href={`/blog/${first.slug}`}>{first.title}</a></h2>
          <p>{first.description}</p>
          <Meta p={first} />
        </article>
      )}
      <div className="more-posts">
        {rest.map((p) => (
          <article key={p.slug}>
            <Cover post={p} />
            <div><h2><a href={`/blog/${p.slug}`}>{p.title}</a></h2><p>{p.description}</p><Meta p={p} /></div>
          </article>
        ))}
      </div>
      {auto.length > 0 && (
        <section className="auto-posts">
          <h2>Written by the site</h2>
          <p>Every week it looks at what I pushed to GitHub and writes it down by itself.</p>
          <ul>{auto.map((p) => <li key={p.slug}><a href={`/blog/${p.slug}`}>{p.title}</a><p>{p.description}</p></li>)}</ul>
        </section>
      )}
    </main>
  )
}

function Post({ p }) {
  const [quick, setQuick] = useState(false)
  const { scrollYProgress } = useScroll()
  const left = useTransform(scrollYProgress, (v) => `${v * 100}%`)
  const next = posts[(posts.indexOf(p) + 1) % posts.length]
  return (
    <main className="post">
      <div className="orbit" aria-hidden="true"><motion.i style={{ left }} /></div>
      <header>
        <Meta p={p} />
        <h1>{p.title}</h1>
        <div className="pace" role="group" aria-label="How much do you want to read?">
          <button type="button" aria-pressed={!quick} onClick={() => setQuick(false)}>Full story, {p.minutes} min</button>
          <button type="button" aria-pressed={quick} onClick={() => setQuick(true)}>I have 20 seconds</button>
        </div>
      </header>
      {quick ? <div className="prose"><p className="quick">{p.short}</p></div> : p.parts.map((part, i) => {
        if (part.html) return <div key={i} className="prose" dangerouslySetInnerHTML={{ __html: part.html }} />
        const Play = PLAY[part.play]
        return <div key={i} className="play"><Play data={p.data} /></div>
      })}
      <footer className="post-end">
        <p>Found a mistake or have a question? <a href={`mailto:${person.email}?subject=${encodeURIComponent(p.title)}`}>Email me</a>.</p>
        <CopyButton text={`${window.location.origin}/blog/${p.slug}`} label="Copy the link" />
        {next !== p && <p className="next">Next: <a href={`/blog/${next.slug}`}>{next.title}</a></p>}
      </footer>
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
    <div className="blog">
      <Sky />
      <header className="blog-nav">
        <a href="/" aria-label="Aaditya Sharma, home"><Mark /></a>
        <nav aria-label="Site"><a href="/">Portfolio</a><a href="/blog" aria-current={slug ? undefined : 'page'}>Blog</a></nav>
        <Toggles />
      </header>
      {post ? <Post key={slug} p={post} /> : slug ? <main className="blog-index"><h1>No such post</h1><p className="lead">Maybe it moved. <a href="/blog">See all posts</a>.</p></main> : <Index />}
    </div>
  )
}
