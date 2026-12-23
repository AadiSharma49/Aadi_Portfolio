import { useEffect, useRef, useState } from 'react'
import { animate } from 'framer-motion'
import { useMedia } from '../lib/ui.jsx'
import { Gen1, Gen2, Gen3 } from './Sites.jsx'

const SITES = [
  { Site: Gen1, name: 'Gen 1', when: 'January 2025', about: 'React and Three.js' },
  { Site: Gen2, name: 'Gen 2', when: 'May 2026', about: 'Next.js' },
  { Site: Gen3, name: 'Gen 3', when: 'December 2026', about: 'React and Vite' },
]
// The picture is 16:9, so an edge on the 2:1 slope leans by this share of its width.
const LEAN = 28.125
const reveal = (t) => { const top = t * (100 + LEAN); return `polygon(0 0, ${top}% 0, ${top - LEAN}% 100%, 0 100%)` }

/** Three versions of the site in one frame. Drag to move through time. */
export default function Generations() {
  const [at, setAt] = useState(0)
  const still = useMedia('(prefers-reduced-motion: reduce)')
  const box = useRef(null)
  const run = useRef(null)
  const touched = useRef(false)

  const take = () => { touched.current = true; run.current?.stop() }
  const glide = (to) => { take(); if (still) setAt(to); else run.current = animate(at, to, { duration: 1.1, ease: [0.5, 0, 0.15, 1], onUpdate: setAt }) }

  // Plays through once by itself, until someone takes over.
  useEffect(() => {
    if (still) return
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      seen.disconnect()
      if (!touched.current) run.current = animate(0, 2, { duration: 5.5, delay: 0.7, ease: 'easeInOut', onUpdate: setAt })
    }, { threshold: 0.6 })
    seen.observe(box.current)
    return () => { seen.disconnect(); run.current?.stop() }
  }, [still])

  const drag = (e) => {
    if (e.type === 'pointermove' && !e.buttons) return
    take()
    const r = box.current.getBoundingClientRect()
    setAt(Math.min(2, Math.max(0, ((e.clientX - r.left) / r.width) * 2)))
  }
  const now = SITES[Math.round(at)]
  return (
    <figure className="gens">
      <div className="gens-frame" ref={box} onPointerDown={drag} onPointerMove={drag}>
        {SITES.map(({ Site, name }, i) => <Site key={name} style={i ? { clipPath: reveal(Math.min(1, Math.max(0, at - i + 1))) } : undefined} />)}
      </div>
      <input type="range" min="0" max="2" step="0.01" value={at} aria-label="Move through the three versions" aria-valuetext={`${now.name}, ${now.when}`}
        onChange={(e) => { take(); setAt(Number(e.target.value)) }} />
      <figcaption>
        {SITES.map((s, i) => (
          <button key={s.name} type="button" aria-pressed={s === now} onClick={() => glide(i)}><b>{s.name}</b><span>{s.when}</span><span>{s.about}</span></button>
        ))}
      </figcaption>
    </figure>
  )
}
