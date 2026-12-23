import { useCallback, useEffect, useState } from 'react'
import Modern from './views/Modern.jsx'
import Classic from './views/Classic.jsx'
import Machine from './views/Machine.jsx'

import { startKeyClicks } from './lib/keyclick.js'
import { hideWhileScrolling } from './lib/hideWhileScrolling.js'
import { sweep } from './lib/sweep.js'

const VIEWS = { modern: Modern, classic: Classic, machine: Machine }

const readView = () => {
  const v = new URLSearchParams(window.location.search).get('view')
  return Object.hasOwn(VIEWS, v ?? '') ? v : 'modern'
}

export default function App() {
  const [view, setView] = useState(readView)

  // The new edition slides in along the slope of the mark.
  const show = useCallback((next) => {
    sweep(() => {
      setView(next)
      window.scrollTo({ top: 0, behavior: 'instant' })
    })
  }, [])

  const choose = useCallback((next) => {
    if (next === readView()) return
    window.history.pushState(null, '', next === 'modern' ? '/' : `/?view=${next}`)
    show(next)
  }, [show])

  useEffect(() => {
    // Hash links also fire popstate; only react when the edition changed.
    const onPop = () => { if (readView() !== document.documentElement.dataset.view) show(readView()) }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [show])

  useEffect(() => { document.documentElement.dataset.view = view }, [view])
  useEffect(startKeyClicks, [])
  useEffect(hideWhileScrolling, [])

  const View = VIEWS[view]
  return <View view={view} onView={choose} />
}
