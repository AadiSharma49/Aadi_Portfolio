import { flushSync } from 'react-dom'

/** Applies a change behind a wipe that runs along the slope of the mark. */
export function sweep(change) {
  const apply = () => flushSync(change)
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (document.startViewTransition && !still) document.startViewTransition(apply)
  else apply()
}
