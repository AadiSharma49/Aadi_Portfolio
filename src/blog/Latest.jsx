import posts from 'virtual:posts'
import '../styles/blog.css'
import Cover from './Cover.jsx'
import { niceDate } from '../lib/ui.jsx'

/** The newest posts, for the home page of each edition. */
// At most one of the weekly posts, so they never push out the ones I wrote.
const shown = [...posts.filter((p) => !p.auto).slice(0, 3), ...posts.filter((p) => p.auto).slice(0, 1)]

export default function Latest() {
  return (
    <div className="latest">
      <ul>
        {shown.map((p) => (
          <li key={p.slug}>
            <a href={`/blog/${p.slug}`}><Cover post={p} /><b>{p.title}</b></a>
            <p>{p.description}</p>
            <p className="date">{niceDate(p.date)}, {p.minutes} min read</p>
          </li>
        ))}
      </ul>
      <p><a href="/blog">All posts</a></p>
    </div>
  )
}
