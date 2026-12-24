// Asks GitHub for my newest merged pull requests while someone is on the page.
// The saved copy shows first, and stays if GitHub doesn't answer.
import { useEffect, useState } from 'react'
import live from '../data/live.js'
import { MERGED_URL, pickMerged } from '../data/merged.js'

const KEY = 'merged'
const KEEP = 10 * 60_000
let asking

const saved = () => {
  try {
    const s = JSON.parse(sessionStorage.getItem(KEY))
    return s && Date.now() - s.at < KEEP ? s.merged : null
  } catch { return null }
}

async function ask() {
  const kept = saved()
  if (kept) return kept
  const res = await fetch(MERGED_URL, { headers: { accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(8000) })
  if (!res.ok) throw new Error(`${res.status}`)
  const found = await res.json()
  const merged = pickMerged(found)
  // GitHub search sometimes gives only part of the answer. Never show less than we already know.
  if (found.incomplete_results || merged.count < live.merged.count || !merged.items.length) return live.merged
  try { sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), merged })) } catch { /* private mode */ }
  return merged
}

export function useMerged() {
  const [merged, setMerged] = useState(live.merged)
  useEffect(() => {
    let here = true
    asking ??= ask().catch(() => live.merged)
    asking.then((m) => here && setMerged(m))
    return () => { here = false }
  }, [])
  return merged
}
