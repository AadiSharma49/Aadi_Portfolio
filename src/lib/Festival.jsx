import { Component, Suspense, lazy, useEffect, useState } from 'react'
import { FESTIVALS, afterLooking, festivalOn } from './festival.js'
import { sweep } from './sweep.js'

const Show = lazy(() => import('./FestivalShow.jsx'))
const memory = (value) => { try { if (value) sessionStorage.setItem('festival', value); return sessionStorage.getItem('festival') } catch { return null } }

// Decoration must never break the page: if a show fails, it is left out.
class Optional extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? null : this.props.children }
}

/** On a festival, the site dresses up after someone has stayed for 20 seconds. `?festival=holi` shows one at once. */
export default function Festival() {
  const [id, setId] = useState(null)

  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get('festival')
    const preview = Object.hasOwn(FESTIVALS, asked ?? '')
    const today = preview ? asked : festivalOn(new Date())
    if (!today || (!preview && memory() === 'off')) return
    const start = () => { if (!preview) memory('on'); sweep(() => { document.documentElement.dataset.festival = today; setId(today) }) }
    return afterLooking(preview || memory() === 'on' ? 1 : 20, start)
  }, [])

  const stop = () => { memory('off'); sweep(() => { delete document.documentElement.dataset.festival; setId(null) }) }
  if (!id) return null
  return <Optional><Suspense fallback={null}><Show id={id} onStop={stop} /></Suspense></Optional>
}
