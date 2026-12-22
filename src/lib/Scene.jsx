import { useEffect, useRef, useState } from 'react'
import { usePrefs } from './prefs.js'
import { useMedia } from './ui.jsx'

/**
 * A canvas driven by a lazily loaded three.js scene.
 * `load` resolves to a function (canvas, { theme, still }) => { setTheme, stop }.
 * `children` show until it is ready, and stay if WebGL is unavailable.
 */
export default function Scene({ className, load, children }) {
  const canvas = useRef(null)
  const scene = useRef(null)
  const { theme } = usePrefs()
  const firstTheme = useRef(theme)
  const [ready, setReady] = useState(false)
  const still = useMedia('(prefers-reduced-motion: reduce)')

  useEffect(() => {
    let gone = false
    load()
      .then((mount) => (gone ? null : mount(canvas.current, { theme: firstTheme.current, still })))
      .then((made) => {
        if (gone) return made?.stop()
        scene.current = made
        setReady(true)
      })
      .catch(() => {}) // No WebGL: keep the fallback.
    return () => { gone = true; scene.current?.stop(); scene.current = null }
  }, [load, still])

  useEffect(() => {
    firstTheme.current = theme
    scene.current?.setTheme(theme)
  }, [theme])

  return (
    <div className={className} data-ready={ready} aria-hidden="true">
      {children}
      {/* A WebGL context cannot be reused after dispose, so each mode gets its own canvas. */}
      <canvas ref={canvas} key={String(still)} />
    </div>
  )
}
