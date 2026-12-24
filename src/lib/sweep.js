import { flushSync } from 'react-dom'

/** Applies a change behind a wipe that runs along the slope of the mark. */
export function sweep(change) {
  const apply = () => flushSync(change)
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || still) return apply()
  // A second change during the wipe skips the first one. The page is still right, so that is no error.
  document.startViewTransition(apply).ready.catch(() => {})
}
