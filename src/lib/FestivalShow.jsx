import { useEffect, useRef } from 'react'
import '../styles/festival.css'
import { FESTIVALS } from './festival.js'
import { usePrefs } from './prefs.js'
import { useMedia } from './ui.jsx'

const rnd = (a, b) => a + Math.random() * (b - a)
const pick = (list) => list[Math.floor(Math.random() * list.length)]
const HOLI = ['236 28 120', '255 196 0', '0 168 107', '28 124 236', '255 106 0', '150 60 220']
const FIRE = ['255 196 84', '255 122 60', '244 238 239', '255 92 120', '120 200 255']
// On 1 January it is this year. In a preview before that, the coming one.
const newYear = () => { const d = new Date(); return d.getFullYear() + (d.getMonth() > 5 ? 1 : 0) }
const TRICOLOUR = ['255 153 51', '255 255 255', '19 136 8']

/** Points that spell a word, for the year in the new-year show. */
function spell(word, w, h) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const g = c.getContext('2d', { willReadFrequently: true })
  g.font = `900 ${Math.min(w / 2.7, h / 2)}px "Archivo Variable", sans-serif`
  g.textAlign = 'center'; g.textBaseline = 'middle'
  g.fillText(word, w / 2, h * 0.42)
  const { data } = g.getImageData(0, 0, w, h)
  const step = Math.max(5, Math.round(Math.sqrt(w * h) / 130))
  const out = []
  for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) if (data[(y * w + x) * 4 + 3] > 128) out.push([x, y])
  return out
}

// Every show returns draw(g, seconds, frame seconds, w, h). `throwAt` answers a tap.
const fireworks = (every, calm) => {
  const sparks = []
  let next = 0.4
  const burst = (x, y) => {
    const colour = pick(FIRE)
    for (let i = 0; i < 54; i++) { const a = rnd(0, 6.3), v = rnd(30, 190); sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(0.9, 1.9), age: 0, colour }) }
  }
  return {
    burst,
    draw(g, t, dt, w, h) {
      if (t > next) { burst(rnd(w * 0.1, w * 0.9), rnd(h * 0.1, h * 0.45)); next = t + (t < 20 ? every : calm) * rnd(0.6, 1.4) }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        if ((s.age += dt) > s.life) { sparks.splice(i, 1); continue }
        s.vx *= 1 - 1.1 * dt; s.vy = s.vy * (1 - 1.1 * dt) + 60 * dt; s.x += s.vx * dt; s.y += s.vy * dt
        g.strokeStyle = `rgb(${s.colour} / ${1 - s.age / s.life})`; g.lineWidth = 2
        g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * 0.07, s.y - s.vy * 0.07); g.stroke()
      }
    },
  }
}

const SHOWS = {
  newyear(w, h, dark) {
    const fire = fireworks(1, 4)
    const dots = spell(String(newYear()), w, h).map(([x, y]) => ({ x, y, a: rnd(0, 6.3), r: rnd(80, w * 0.6), c: pick(FIRE), wait: rnd(0, 0.7) }))
    return { draw(g, t, dt, W, H) {
      // The page dims while the year is up, so both can be read.
      const veil = Math.min(1, t / 0.8, Math.max(0, (8 - t) / 1.2))
      if (veil > 0) { g.fillStyle = `rgb(${dark ? '6 8 24' : '255 250 244'} / ${0.8 * veil})`; g.fillRect(0, 0, W, H) }
      fire.draw(g, t, dt, W, H)
      if (t > 9) return
      for (const d of dots) { // Fly in, hold the year, then fall.
        const k = Math.min(1, Math.max(0, (t - d.wait) / 1.6)); const away = (1 - k) ** 3 * d.r; const drop = t > 6.5 ? (t - 6.5) ** 2 * (90 + d.r * 0.2) : 0
        g.fillStyle = `rgb(${dark ? d.c : '178 58 80'} / ${k * (1 - Math.max(0, t - 6.5) / 2.5)})`
        g.fillRect(d.x + Math.cos(d.a) * away, d.y + Math.sin(d.a) * away + drop, 4, 4)
      }
    } }
  },
  republic(w, h, dark) {
    const motes = Array.from({ length: 46 }, (_, i) => ({ x: rnd(0, w), y: rnd(0, h), v: rnd(8, 26), r: rnd(1.4, 3.6), c: TRICOLOUR[i % 3] }))
    return { draw(g, t, dt, W, H) {
      const p = (t % 16) / 5 // A flypast every 16 seconds, along the slope of the logo.
      if (p < 2) {
        const at = (k) => [-0.15 * W + k * 1.35 * W, H * 0.8 - k * H * 0.62 - Math.sin(k * 3) * H * 0.06]
        const band = Math.max(9, H * 0.024)
        TRICOLOUR.forEach((c, i) => {
          g.lineWidth = band; g.lineCap = 'butt'
          const end = Math.min(1, p); const ink = !dark && i === 1 ? '214 214 222' : c
          const fade = g.createLinearGradient(at(0)[0], 0, at(end)[0] + 0.01, 0) // The far end of the smoke is the oldest.
          fade.addColorStop(0, `rgb(${ink} / ${Math.max(0, 0.7 - p * 0.45)})`); fade.addColorStop(1, `rgb(${ink} / ${Math.max(0, 0.8 - (p - end) * 0.8)})`)
          g.strokeStyle = fade; g.beginPath()
          for (let k = 0; k <= 40; k++) { const [x, y] = at((k / 40) * end); g.lineTo(x, y + i * band) }
          g.stroke()
        })
      }
      for (const m of motes) { m.y -= m.v * dt; if (m.y < -5) { m.y = H + 5; m.x = rnd(0, W) } g.fillStyle = `rgb(${!dark && m.c === TRICOLOUR[1] ? '150 150 165' : m.c} / 0.7)`; g.beginPath(); g.arc(m.x, m.y, m.r, 0, 7); g.fill() }
    } }
  },
  holi() {
    const puffs = []
    let next = 0
    const throwAt = (x, y, size = 1) => { const c = pick(HOLI); for (let i = 0; i < 16; i++) { const a = rnd(0, 6.3), v = rnd(10, 130) * size; puffs.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(26, 80) * size, age: 0, life: rnd(2.2, 4.4), c }) } while (puffs.length > 260) puffs.shift() }
    return { throwAt, draw(g, t, dt, W, H) {
      if (t > next) { throwAt(rnd(0, W), rnd(H * 0.1, H * 0.95), Math.min(1.5, W / 700)); next = t + (t < 8 ? 0.35 : 3.5) }
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i]
        if ((p.age += dt) > p.life) { puffs.splice(i, 1); continue }
        const k = p.age / p.life; p.vx *= 1 - 2.4 * dt; p.vy = p.vy * (1 - 2.4 * dt) + 5 * dt; p.x += p.vx * dt; p.y += p.vy * dt
        const r = p.r * (0.4 + Math.sqrt(k) * 1.2); const f = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r)
        f.addColorStop(0, `rgb(${p.c} / ${0.36 * (1 - k)})`); f.addColorStop(1, `rgb(${p.c} / 0)`)
        g.fillStyle = f; g.fillRect(p.x - r, p.y - r, r * 2, r * 2)
      }
    } }
  },
  diwali(w) {
    const fire = fireworks(1.5, 6)
    const many = Math.max(5, Math.round(w / 150))
    const lamps = Array.from({ length: many }, (_, i) => ({ k: (i + 0.5) / many, on: 0.3 + i * 0.22, p: rnd(0, 9) }))
    return { draw(g, t, dt, W, H) {
      fire.draw(g, t, dt, W, H)
      for (const l of lamps) { // Diyas, lit one after another.
        const x = l.k * W; const y = H - 13; const lit = Math.min(1, Math.max(0, (t - l.on) * 2)); const f = lit * (1 + 0.13 * Math.sin(t * 9 + l.p) + 0.08 * Math.sin(t * 23 + l.p))
        const glow = g.createRadialGradient(x, y - 18, 0, x, y - 18, 95); glow.addColorStop(0, `rgb(255 170 60 / ${0.42 * f})`); glow.addColorStop(1, 'rgb(255 150 40 / 0)')
        g.fillStyle = glow; g.fillRect(x - 95, y - 113, 190, 126)
        g.fillStyle = '#b5532a'; g.beginPath(); g.moveTo(x - 21, y - 7); g.quadraticCurveTo(x, y + 19, x + 21, y - 7); g.closePath(); g.fill()
        g.fillStyle = '#7c3216'; g.beginPath(); g.ellipse(x, y - 7, 21, 4.5, 0, 0, 7); g.fill()
        if (lit) for (const [s, c] of [[1, '#ff9a2e'], [0.55, '#fff0b8']]) { const b = 25 * f * s; const lean = Math.sin(t * 5 + l.p) * 2.5; g.fillStyle = c; g.beginPath(); g.moveTo(x, y - 7); g.quadraticCurveTo(x - 8.5 * s, y - 9 - b * 0.4, x + lean, y - 9 - b); g.quadraticCurveTo(x + 8.5 * s, y - 9 - b * 0.4, x, y - 7); g.fill() }
      }
    } }
  },
  christmas(w, h, dark) {
    const flakes = Array.from({ length: Math.min(170, Math.round(w / 7)) }, () => { const d = Math.random(); return { x: rnd(0, w), y: rnd(-h, h), r: 1 + d * 2.8, v: 22 + d * 55, p: rnd(0, 9) } })
    const bulbs = Math.round(w / 62)
    return { draw(g, t, dt, W, H) {
      const drop = (x) => 56 + 15 * Math.abs(Math.sin((x / W) * Math.PI * Math.max(2, Math.round(W / 320))))
      g.strokeStyle = dark ? 'rgb(255 255 255 / 0.35)' : 'rgb(20 40 25 / 0.5)'; g.lineWidth = 1.5; g.beginPath(); for (let x = 0; x <= W; x += 8) g.lineTo(x, drop(x)); g.stroke()
      for (let i = 0; i < bulbs; i++) { const x = ((i + 0.5) / bulbs) * W; const y = drop(x) + 7; const c = ['226 54 54', '255 196 84', '40 160 90', '90 150 255'][i % 4]; const on = 0.55 + 0.45 * Math.sin(t * 1.6 + i * 1.9); g.fillStyle = `rgb(${c} / ${0.2 * on})`; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); g.fillStyle = `rgb(${c} / ${0.5 + 0.5 * on})`; g.beginPath(); g.ellipse(x, y, 4, 6, 0, 0, 7); g.fill() }
      g.fillStyle = dark ? 'rgb(255 255 255 / 0.8)' : 'rgb(120 150 185 / 0.75)'
      for (const f of flakes) { f.y += f.v * dt; if (f.y > H + 5) { f.y = -5; f.x = rnd(0, W) } g.beginPath(); g.arc(f.x + Math.sin(t * 0.8 + f.p) * 16, f.y, f.r, 0, 7); g.fill() }
    } }
  },
}

export default function FestivalShow({ id, onStop }) {
  const ref = useRef(null)
  const { theme } = usePrefs()
  const still = useMedia('(prefers-reduced-motion: reduce)')
  const { greeting, note } = FESTIVALS[id]

  useEffect(() => {
    if (still) return // The colours and the greeting are enough.
    const canvas = ref.current
    const g = canvas.getContext('2d')
    let show, w, h, frame, before, t = 0
    const size = () => {
      if (w === canvas.clientWidth && Math.abs(h - canvas.clientHeight) < 120) return // A phone's address bar is not a new screen.
      const dpr = Math.min(window.devicePixelRatio, 1.5)
      w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w * dpr; canvas.height = h * dpr
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      show = SHOWS[id](w, h, theme === 'dark')
    }
    const loop = (now) => {
      frame = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (now - (before ?? now)) / 1000)
      before = now; t += dt
      g.clearRect(0, 0, w, h)
      show.draw(g, t, dt, w, h)
    }
    const tap = (e) => show.throwAt?.(e.clientX, e.clientY)
    size()
    frame = requestAnimationFrame(loop)
    window.addEventListener('resize', size)
    window.addEventListener('pointerdown', tap, { passive: true })
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', size); window.removeEventListener('pointerdown', tap) }
  }, [id, theme, still])

  return (
    <>
      <canvas ref={ref} className="festival" aria-hidden="true" />
      <div className="festival-card">
        <p role="status"><b>{greeting(newYear())}</b> <span>{note}</span></p>
        <button type="button" onClick={onStop}>Turn off</button>
      </div>
    </>
  )
}
