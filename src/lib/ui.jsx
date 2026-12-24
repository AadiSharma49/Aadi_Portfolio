import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { motion } from 'framer-motion'
import { FiMoon, FiSun, FiVolume2, FiVolumeX } from 'react-icons/fi'
import { toggleSound, toggleTheme, usePrefs } from './prefs.js'

export function useMedia(query) {
  const subscribe = useCallback((cb) => {
    const m = window.matchMedia(query)
    m.addEventListener('change', cb)
    return () => m.removeEventListener('change', cb)
  }, [query])
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
}

// The three pieces of the mark, in its original 700px coordinates.
export const SHARDS = [
  [[350, 236], [405, 346], [355, 346], [325, 286]],
  [[317, 304], [342, 352], [303, 431], [236, 465]],
  [[355, 361], [413, 361], [465, 465], [398, 429], [387, 407], [333, 407]],
]

export const Mark = (props) => (
  <svg viewBox="236 236 229 229" fill="currentColor" aria-hidden="true" {...props}>
    {SHARDS.map((s) => <polygon key={s[0].join()} points={s.map((p) => p.join()).join(' ')} />)}
  </svg>
)

/** The part of the page being read: the last one whose top has passed the upper third of the window. */
function useReading(names, off) {
  const [at, setAt] = useState(null)
  const all = names.join()
  useEffect(() => {
    if (off) return
    const look = () => {
      const passed = all.split(',').filter((n) => (document.getElementById(n.toLowerCase())?.getBoundingClientRect().top ?? Infinity) < window.innerHeight / 3)
      // The last part can be too short to reach that line.
      const end = window.scrollY > 0 && window.innerHeight + window.scrollY > document.documentElement.scrollHeight - 4
      setAt((end ? all.split(',').at(-1) : passed.at(-1)) ?? null)
    }
    look()
    window.addEventListener('scroll', look, { passive: true })
    return () => window.removeEventListener('scroll', look)
  }, [all, off])
  return at
}

/** The top bar. One line sits under the part being read and glides to the link under the pointer.
    The blog has no view switch, so it leaves `onView` out. */
export function Bar({ view, onView, links = [], current }) {
  const still = useMedia('(prefers-reduced-motion: reduce)')
  const [over, setOver] = useState(null)
  const reading = useReading(links, !onView)
  const here = current ?? reading
  const on = over ?? here
  const items = [...links.map((s) => [s, `${onView ? '' : '/'}#${s.toLowerCase()}`]), ['Blog', '/blog']]
  return (
    <header className="bar">
      <a className="bar-name" href={onView ? '#top' : '/'} aria-label={onView ? 'Aaditya Sharma, back to top' : 'Aaditya Sharma, home'}><Mark /><span>Aaditya Sharma</span></a>
      <nav aria-label="Sections" onPointerLeave={() => setOver(null)} onBlur={() => setOver(null)}>
        {items.map(([name, href]) => (
          <a key={name} href={href} data-on={on === name || undefined} aria-current={here === name ? (current ? 'page' : 'true') : undefined}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setOver(name)} onFocus={(e) => e.target.matches(':focus-visible') && setOver(name)}>
            {name}
            {on === name && <motion.i layoutId="bar-line" aria-hidden="true" transition={still ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }} />}
          </a>
        ))}
      </nav>
      {onView && (
        <div className="switch" role="group" aria-label="Who is reading?">
          {[['human', 'Human'], ['agent', 'Agent']].map(([id, label]) => <button key={id} type="button" aria-pressed={view === id} onClick={() => onView(id)}>{label}</button>)}
        </div>
      )}
      <Toggles />
    </header>
  )
}

export function Toggles() {
  const { theme, sound } = usePrefs()
  const themeLabel = theme === 'dark' ? 'Use the light theme' : 'Use the dark theme'
  const soundLabel = sound ? 'Turn click sounds off' : 'Turn click sounds on'
  return (
    <div className="toggles">
      <button type="button" onClick={toggleTheme} aria-label={themeLabel} title={themeLabel}>{theme === 'dark' ? <FiSun /> : <FiMoon />}</button>
      <button type="button" onClick={toggleSound} aria-label={soundLabel} title={soundLabel}>{sound ? <FiVolume2 /> : <FiVolumeX />}</button>
    </div>
  )
}

export function CopyButton({ text, label = 'Copy' }) {
  const [state, setState] = useState('Copy')
  useEffect(() => {
    if (state === 'Copy') return
    const t = setTimeout(() => setState('Copy'), 1800)
    return () => clearTimeout(t)
  }, [state])
  return (
    <button type="button" className="copy" aria-live="polite"
      onClick={() => navigator.clipboard.writeText(text).then(() => setState('Copied'), () => setState('Select it by hand'))}>
      {state === 'Copy' ? label : state}
    </button>
  )
}

export const niceDate = (iso) =>
  iso ? new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : ''
