import { useEffect, useRef } from 'react'
import { useMedia } from './ui.jsx'

/** Earth at night from the space station (NASA). `clip` is orbit or cities. Plays only while visible. */
export default function Footage({ clip, paused = false }) {
  const ref = useRef(null)
  const still = useMedia('(prefers-reduced-motion: reduce)')
  const stop = paused || still

  useEffect(() => {
    const video = ref.current
    if (stop) { video.pause(); return }
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) video.play().catch(() => {}) // Blocked by the browser: the poster stays.
      else video.pause()
    })
    seen.observe(video)
    return () => { seen.disconnect(); video.pause() }
  }, [stop])

  return <video ref={ref} className="footage" src={`/media/${clip}.mp4`} poster={`/media/${clip}.webp`} muted loop playsInline preload="none" tabIndex="-1" aria-hidden="true" />
}
