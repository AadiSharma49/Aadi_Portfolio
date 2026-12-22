// A real MacBook key press on every click or tap.
// Recording: "Slow MacBook keyboard #2" by Joseph Sardin, bigsoundbank.com, CC0.
import { soundOn } from './prefs.js'

const FILES = [1, 2, 3].map((n) => `/media/key-${n}.wav`)

export function startKeyClicks() {
  let context
  let files
  let buffers = []
  let last = -1

  // Fetch early, decode on the first click: browsers only allow audio after one.
  const load = () => (files ??= Promise.all(FILES.map((f) => fetch(f).then((r) => r.arrayBuffer()))).catch(() => { files = undefined; return [] }))
  const idle = window.setTimeout(load, 1500)

  const play = async () => {
    // Read before awaiting, so the button that turns sound off still clicks.
    if (!soundOn()) return
    context ??= new AudioContext()
    if (context.state === 'suspended') await context.resume()
    if (!buffers.length) buffers = await Promise.all((await load()).map((data) => context.decodeAudioData(data.slice(0))))
    if (!buffers.length) return
    let n = Math.floor(Math.random() * buffers.length)
    if (n === last) n = (n + 1) % buffers.length
    last = n
    const source = context.createBufferSource()
    const volume = context.createGain()
    source.buffer = buffers[n]
    source.playbackRate.value = 0.96 + Math.random() * 0.08
    volume.gain.value = 0.55
    source.connect(volume).connect(context.destination)
    source.start()
  }
  const quiet = () => play().catch(() => {})

  // Mouse: on press. Touch: on release, because scrolling also starts with a press.
  const down = (e) => { if (e.pointerType === 'mouse') quiet() }
  const up = (e) => { if (e.pointerType !== 'mouse') quiet() }
  window.addEventListener('pointerdown', down, true)
  window.addEventListener('pointerup', up, true)
  return () => {
    window.clearTimeout(idle)
    window.removeEventListener('pointerdown', down, true)
    window.removeEventListener('pointerup', up, true)
    context?.close()
  }
}
