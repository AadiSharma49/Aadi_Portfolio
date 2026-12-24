import { useCallback, useEffect, useState } from 'react'
import Human from './views/Human.jsx'
import Agent from './views/Agent.jsx'
import { startKeyClicks } from './lib/keyclick.js'
import { hideWhileScrolling } from './lib/hideWhileScrolling.js'
import { sweep } from './lib/sweep.js'
import { jump } from './lib/smooth.js'

// Old links to the machine edition still land in the right place.
const readView = () => (/^(agent|machine)$/.test(new URLSearchParams(window.location.search).get('view')) ? 'agent' : 'human')

/** The section being read: the last one whose top has passed the upper third of the window. */
const reading = () => [...document.querySelectorAll('main section[id]')].filter((s) => s.getBoundingClientRect().top < window.innerHeight / 3).at(-1)?.id

export default function App() {
  const [view, setView] = useState(readView)

  // Both views have the same sections, so switching keeps your place.
  const show = useCallback((next) => {
    const at = reading()
    sweep(() => {
      setView(next)
      queueMicrotask(() => jump(document.getElementById(at)))
    })
  }, [])

  const choose = useCallback((next) => {
    if (next === readView()) return
    window.history.pushState(null, '', next === 'human' ? '/' : '/?view=agent')
    show(next)
  }, [show])

  useEffect(() => {
    // Hash links also fire popstate; only react when the view changed.
    const onPop = () => { if (readView() !== document.documentElement.dataset.view) show(readView()) }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [show])

  useEffect(() => { document.documentElement.dataset.view = view }, [view])
  useEffect(startKeyClicks, [])
  useEffect(hideWhileScrolling, [])

  const View = view === 'agent' ? Agent : Human
  return <View onView={choose} />
}
