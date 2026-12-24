import Lenis from 'lenis'

let lenis

/** Wheel scrolling glides, and so do links inside the page. Fingers keep the phone's own scrolling. */
export function smoothScroll() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  lenis = new Lenis({ autoRaf: true, lerp: 0.11, anchors: { duration: 1 }, allowNestedScroll: true })
  // Lenis waits a moment before it measures the page again. A quick click after loading would then go to the top.
  new ResizeObserver(() => lenis.resize()).observe(document.documentElement)
}

/** Go to an element, or to the top, at once. It also ends a glide that is still running. */
export function jump(target) {
  if (lenis) {
    lenis.resize()
    lenis.scrollTo(target ?? 0, { immediate: true, force: true })
  } else if (target) target.scrollIntoView({ behavior: 'instant' })
  else window.scrollTo({ top: 0, behavior: 'instant' })
}
