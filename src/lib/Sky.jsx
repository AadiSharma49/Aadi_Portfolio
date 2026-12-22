import { useEffect, useRef } from 'react'
import { usePrefs } from './prefs.js'
import { useMedia } from './ui.jsx'

const INK = { dark: '255 255 255', light: '20 24 32' }

/** Star field fixed behind a whole page. Near stars move more as you scroll; now and then one falls. */
export default function Sky() {
  const ref = useRef(null)
  const { theme } = usePrefs()
  const still = useMedia('(prefers-reduced-motion: reduce)')

  useEffect(() => {
    const canvas = ref.current
    const g = canvas.getContext('2d')
    const ink = INK[theme]
    let stars = []
    let w = 0
    let h = 0
    let frame = 0
    let before = 0
    let fall = null
    let nextFall = performance.now() + 3500

    const draw = (now) => {
      g.clearRect(0, 0, w, h)
      const scroll = window.scrollY
      for (const s of stars) {
        const y = (((s.y - scroll * s.depth * 0.22 - (still ? 0 : now * s.depth * 0.004)) % h) + h) % h
        const light = still ? 0.75 : 0.65 + 0.35 * Math.sin(now * s.pace + s.x)
        g.fillStyle = `rgb(${ink} / ${s.light * light})`
        g.beginPath()
        g.arc(s.x, y, s.size, 0, 7)
        g.fill()
      }
      if (still) return
      if (!fall && now > nextFall) fall = { x: w * (0.25 + Math.random() * 0.7), y: h * Math.random() * 0.4, at: now }
      if (fall) {
        const t = (now - fall.at) / 900
        if (t >= 1) { fall = null; nextFall = now + 6000 + Math.random() * 7000 } else {
          // Falls along the slope of the mark.
          const x = fall.x - t * 210
          const y = fall.y + t * 420
          const tail = g.createLinearGradient(x, y, x + 45, y - 90)
          tail.addColorStop(0, `rgb(${ink} / ${0.8 * Math.sin(t * Math.PI)})`)
          tail.addColorStop(1, `rgb(${ink} / 0)`)
          g.strokeStyle = tail
          g.lineWidth = 1.4
          g.beginPath()
          g.moveTo(x, y)
          g.lineTo(x + 45, y - 90)
          g.stroke()
        }
      }
    }
    const loop = (now) => {
      frame = requestAnimationFrame(loop)
      if (now - before < 30) return // About 30 a second is enough for stars.
      before = now
      draw(now)
    }
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 1.5)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      stars = Array.from({ length: Math.min(260, Math.round((w * h) / 5200)) }, () => {
        const depth = Math.random() ** 2.2
        return { x: Math.random() * w, y: Math.random() * h, depth, size: 0.45 + depth * 1.1, light: 0.25 + depth * 0.6, pace: 0.0006 + Math.random() * 0.0014 }
      })
      draw(performance.now())
    }
    const sizes = new ResizeObserver(resize)
    sizes.observe(canvas)
    const redraw = () => draw(0)
    if (still) window.addEventListener('scroll', redraw, { passive: true })
    else frame = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(frame); sizes.disconnect(); window.removeEventListener('scroll', redraw) }
  }, [theme, still])

  return <canvas ref={ref} className="sky" aria-hidden="true" />
}
