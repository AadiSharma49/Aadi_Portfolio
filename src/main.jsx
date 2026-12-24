import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/hanken-grotesk'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './index.css'
import './styles/site.css'
import App from './App.jsx'
import Festival from './lib/Festival.jsx'
import { smoothScroll } from './lib/smooth.js'

const Blog = lazy(() => import('./blog/Blog.jsx'))
const onBlog = /^\/blog(\/|$)/.test(window.location.pathname)

smoothScroll()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {onBlog ? <Suspense fallback={null}><Blog /></Suspense> : <App />}
    <Festival />
  </StrictMode>,
)
