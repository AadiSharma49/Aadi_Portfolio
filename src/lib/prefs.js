// Theme and sound, shared by all three editions and remembered between visits.
import { useSyncExternalStore } from 'react'
import { sweep } from './sweep.js'

const read = (key) => { try { return localStorage.getItem(key) } catch { return null } }
const write = (key, value) => { try { localStorage.setItem(key, value) } catch { /* private mode */ } }

let prefs = {
  theme: read('theme') === 'light' ? 'light' : 'dark',
  sound: read('sound') !== 'off',
}
const listeners = new Set()

function set(patch) {
  prefs = { ...prefs, ...patch }
  document.documentElement.dataset.theme = prefs.theme
  listeners.forEach((l) => l())
}

const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l) }
export const usePrefs = () => useSyncExternalStore(subscribe, () => prefs)
export const soundOn = () => prefs.sound

export function toggleTheme() {
  const theme = prefs.theme === 'dark' ? 'light' : 'dark'
  write('theme', theme)
  sweep(() => set({ theme }))
}

export function toggleSound() {
  write('sound', prefs.sound ? 'off' : 'on')
  set({ sound: !prefs.sound })
}
