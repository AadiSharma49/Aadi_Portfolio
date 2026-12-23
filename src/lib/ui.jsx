import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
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

const EDITIONS = [['modern', 'Modern'], ['classic', 'Classic'], ['machine', 'Machine']]

export const EditionSwitch = ({ view, onView }) => (
  <div className="switch" role="group" aria-label="Choose an edition of this site">
    {EDITIONS.map(([id, label]) => (
      <button key={id} type="button" aria-pressed={view === id} onClick={() => onView(id)}>{label}</button>
    ))}
  </div>
)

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
