// The mark in 3D. Its faces are printed with the profile summary as 8-bit text.
import {
  BufferAttribute, BufferGeometry, CanvasTexture, DirectionalLight, ExtrudeGeometry, Group, HemisphereLight, Mesh, MeshStandardMaterial,
  PerspectiveCamera, Points, PointsMaterial, Scene, Shape, SRGBColorSpace, WebGLRenderer,
} from 'three'
import { SHARDS } from './ui.jsx'
import { bitsSource, toBits } from '../agent/formats.js'

const FACE = '#c5d6e2'
const SIDE = { light: '#2a1016', dark: '#8f3143' }
const INK = '#6b1d2b'

// Each piece leaves the mark along its own long edge.
const EXITS = [[-0.447, 0.894], [-0.447, -0.894], [0.447, -0.894]]

const toUnit = ([x, y]) => [(x - 350.5) / 114.5, (350.5 - y) / 114.5]

function printedFace() {
  const c = document.createElement('canvas')
  c.width = c.height = 2048
  const g = c.getContext('2d')
  g.fillStyle = FACE
  g.fillRect(0, 0, 2048, 2048)
  g.fillStyle = INK
  g.font = '600 34px "Martian Mono Variable", monospace'
  const bits = toBits(bitsSource())
  let i = 0
  for (let y = 44; y < 2060; y += 50) {
    let row = ''
    for (let n = 0; n < 11; n++) row += `${bits[i++ % bits.length]} `
    g.fillText(row, 10, y)
  }
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  t.repeat.set(0.5, 0.5)
  t.offset.set(0.5, 0.5)
  return t
}

// A flat ring of dust, denser toward the inside, like Saturn's.
function ringOfDust(count) {
  const at = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const r = 1.42 + Math.random() ** 1.6 * 0.62
    const a = Math.random() * Math.PI * 2
    at.set([Math.cos(a) * r, (Math.random() - 0.5) * 0.03, Math.sin(a) * r], i * 3)
  }
  return new BufferGeometry().setAttribute('position', new BufferAttribute(at, 3))
}

export async function mountMark(canvas, { theme, still }) {
  await document.fonts.load('600 34px "Martian Mono Variable"').catch(() => {})
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 0.1, 50)
  camera.position.z = 6.2
  scene.add(new HemisphereLight('#ffffff', '#7a3340', 1.7))
  const key = new DirectionalLight('#ffffff', 2.4)
  key.position.set(-2, 3, 4)
  scene.add(key)

  const texture = printedFace()
  const face = new MeshStandardMaterial({ map: texture, roughness: 0.55 })
  const side = new MeshStandardMaterial({ color: SIDE[theme], roughness: 0.4 })
  const mark = new Group()
  const pieces = SHARDS.map((points) => {
    const shape = new Shape()
    points.map(toUnit).forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)))
    const geometry = new ExtrudeGeometry(shape, { depth: 0.34, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 })
    geometry.translate(0, 0, -0.17)
    const mesh = new Mesh(geometry, [face, side])
    mark.add(mesh)
    return mesh
  })
  scene.add(mark)
  const specks = new PointsMaterial({ color: FACE, size: 0.017, transparent: true, opacity: 0.85 })
  const ring = new Points(ringOfDust(2200), specks)
  const tilt = new Group().add(ring)
  tilt.rotation.set(0.34, 0, 0.3)
  scene.add(tilt)

  const REST = { x: 0.1, y: -0.42 }
  const pointer = { x: 0, y: 0 }
  const start = performance.now()
  let frame = 0
  let visible = true

  const draw = (now) => {
    const t = still ? 1 : Math.min((now - start) / 1500, 1)
    const arrive = 1 - (1 - t) ** 4
    // Scrolling past the hero takes the mark apart again.
    const leave = still ? 0 : Math.min(window.scrollY / window.innerHeight, 1)
    const spread = (1 - arrive) * 2.4 + leave * 1.5
    pieces.forEach((p, i) => {
      p.position.set(EXITS[i][0] * spread, EXITS[i][1] * spread, (i - 1) * spread * 0.35)
      p.rotation.z = (i - 1) * leave * 0.35
    })
    mark.rotation.x += (REST.x + pointer.y * 0.28 - mark.rotation.x) * (still ? 1 : 0.07)
    mark.rotation.y += (REST.y + pointer.x * 0.5 + leave * 0.9 - mark.rotation.y) * (still ? 1 : 0.07)
    mark.position.y = still ? 0 : Math.sin(now / 1700) * 0.035
    ring.rotation.y = still ? 0 : now / 14000
    tilt.scale.setScalar(0.6 + arrive * 0.4 + leave * 0.7)
    specks.opacity = 0.85 * arrive * (1 - leave)
    renderer.render(scene, camera)
  }
  const loop = (now) => {
    draw(now)
    frame = visible ? requestAnimationFrame(loop) : 0
  }

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.position.z = 6.2 / Math.min(1, camera.aspect / 1.06)
    camera.updateProjectionMatrix()
    draw(performance.now())
  }
  const onPointer = (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1
  }

  const sizes = new ResizeObserver(resize)
  sizes.observe(canvas)
  const seen = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    if (visible && !frame && !still) frame = requestAnimationFrame(loop)
  })
  seen.observe(canvas)
  if (!still) {
    window.addEventListener('pointermove', onPointer, { passive: true })
    frame = requestAnimationFrame(loop)
  }
  resize()

  const setTheme = (next) => {
    side.color.set(SIDE[next])
    draw(performance.now())
  }
  const stop = () => {
    visible = false
    cancelAnimationFrame(frame)
    sizes.disconnect()
    seen.disconnect()
    window.removeEventListener('pointermove', onPointer)
    pieces.forEach((p) => p.geometry.dispose())
    ring.geometry.dispose()
    specks.dispose()
    texture.dispose()
    face.dispose()
    side.dispose()
    renderer.dispose()
  }
  return { setTheme, stop }
}
