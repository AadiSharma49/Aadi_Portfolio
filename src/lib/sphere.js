// The wireframe globe from the earlier version of this portfolio, now a planet with a ring and a moon.
import {
  BufferAttribute, BufferGeometry, Group, IcosahedronGeometry, Mesh, MeshBasicMaterial, PerspectiveCamera, Points,
  PointsMaterial, Scene, WebGLRenderer,
} from 'three'

const COLOUR = { light: '#0a0a0a', dark: '#fafafa' }

function dust(count) {
  const at = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const r = 2.6 + Math.random() * 1.6
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(Math.random() * 2 - 1)
    at.set([r * Math.sin(phi) * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta), r * Math.cos(phi)], i * 3)
  }
  return new BufferGeometry().setAttribute('position', new BufferAttribute(at, 3))
}

function ringOfDust(count) {
  const at = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const r = 1.95 + Math.random() * 0.5
    const a = Math.random() * Math.PI * 2
    at.set([Math.cos(a) * r, 0, Math.sin(a) * r], i * 3)
  }
  return new BufferGeometry().setAttribute('position', new BufferAttribute(at, 3))
}

export function mountSphere(canvas, { theme, still }) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  const scene = new Scene()
  const camera = new PerspectiveCamera(45, 1, 0.1, 50)
  camera.position.z = 5.2

  const lines = new MeshBasicMaterial({ wireframe: true, transparent: true, opacity: 0.32, color: COLOUR[theme] })
  const specks = new PointsMaterial({ size: 0.018, transparent: true, opacity: 0.4, depthWrite: false, color: COLOUR[theme] })
  const globe = new Mesh(new IcosahedronGeometry(1.3, 1), lines)
  const field = new Points(dust(600), specks)
  const ring = new Points(ringOfDust(1500), specks)
  const moon = new Mesh(new IcosahedronGeometry(0.17, 0), lines)
  moon.position.x = 2.75
  const orbit = new Group().add(ring, moon)
  const tilt = new Group().add(orbit)
  tilt.rotation.set(0.38, 0, -0.32)
  const all = new Group().add(globe, field, tilt)
  scene.add(all)

  const pointer = { x: 0, y: 0 }
  let frame = 0
  let visible = true
  let before = performance.now()

  const loop = (now) => {
    const dt = Math.min((now - before) / 1000, 0.05)
    before = now
    globe.rotation.y += dt * 0.09
    globe.rotation.x += dt * 0.035
    field.rotation.y -= dt * 0.02
    orbit.rotation.y += dt * 0.16
    moon.rotation.y += dt * 0.5
    all.rotation.y += (pointer.x * 0.35 - all.rotation.y) * 0.05
    all.rotation.x += (pointer.y * 0.22 - all.rotation.x) * 0.05
    renderer.render(scene, camera)
    frame = visible ? requestAnimationFrame(loop) : 0
  }
  const onPointer = (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1
  }
  const sizes = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    // On wide screens the globe sits beside the text instead of behind it.
    all.position.x = w > 900 ? 2.1 : 0
    renderer.render(scene, camera)
  })
  sizes.observe(canvas)
  const seen = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    if (visible && !frame && !still) frame = requestAnimationFrame(loop)
  })
  if (!still) {
    seen.observe(canvas)
    window.addEventListener('pointermove', onPointer, { passive: true })
  }

  return {
    setTheme(next) {
      lines.color.set(COLOUR[next])
      specks.color.set(COLOUR[next])
      renderer.render(scene, camera)
    },
    stop() {
      visible = false
      cancelAnimationFrame(frame)
      sizes.disconnect()
      seen.disconnect()
      window.removeEventListener('pointermove', onPointer)
      globe.geometry.dispose()
      field.geometry.dispose()
      ring.geometry.dispose()
      moon.geometry.dispose()
      lines.dispose()
      specks.dispose()
      renderer.dispose()
    },
  }
}
