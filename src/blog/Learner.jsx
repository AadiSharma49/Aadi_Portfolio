import { useState } from 'react'
import learned from '../data/learned.js'
import { guess } from '../agent/learn.js'
import { findSkill } from '../agent/match.js'
import { niceDate } from '../lib/ui.jsx'
import { results } from '../../research/results.json'

const WAYS = [
  ['By hand', 'Only names I typed in', (q) => findSkill(q)],
  ['Guessing', 'Anything that looks close', guess],
  ['Learned, checked', 'What the site does now', (q) => findSkill(q, learned.names)],
]
const TRY = ['mongo', 'pgsql', 'CircuitPython', 'Dragon Ruby', 'expressjs', 'API']

/** Type a word, see what three matchers would say about me, and how each did in the exam. */
export default function Learner() {
  const [q, setQ] = useState('CircuitPython')
  return (
    <figure className="learner">
      <label htmlFor="learn-q">Type any technology</label>
      <input id="learn-q" value={q} onChange={(e) => setQ(e.target.value.slice(0, 60))} spellCheck="false" autoComplete="off" />
      <p className="try">{TRY.map((t) => <button key={t} type="button" aria-pressed={t === q} onClick={() => setQ(t)}>{t}</button>)}</p>
      <div className="ways" aria-live="polite">
        {WAYS.map(([name, what, find]) => {
          const r = results.sealed[name]
          const hit = find(q)
          return (
            <section key={name}>
              <h3>{name}</h3>
              <p>{what}</p>
              <p className="says" data-hit={!!hit}>{hit ? <>“They know {hit.name}”</> : 'Not listed'}</p>
              <dl>
                <div><dt>Names it knew</dt><dd>{r.found} of {r.of}</dd><i style={{ width: `${(r.found / r.of) * 100}%` }} /></div>
                <div data-bad><dt>False claims about me</dt><dd>{r.falseClaims}</dd><i style={{ width: `${(r.falseClaims / results.sealed.Guessing.falseClaims) * 100}%` }} /></div>
              </dl>
            </section>
          )
        })}
      </div>
      <figcaption>The bars are from the sealed half of the exam. Last lesson: {niceDate(learned.log[0].day)}, {learned.log[0].added.length} new names. Names come from <a href="https://stackoverflow.com/tags/synonyms">Stack Overflow’s tag synonyms</a>.</figcaption>
    </figure>
  )
}
