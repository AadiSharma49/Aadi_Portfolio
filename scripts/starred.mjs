// I star one of my own repos on GitHub, and it becomes a project on the site. I unstar it, and it leaves.
// Run by the refresh workflow. If anything fails, the last good list stays in place.
import { existsSync } from 'node:fs'
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { mine } from '../src/data/profile.js'
import old from '../src/data/starred.js'
import { problem, toProject } from './star.mjs'

const USER = 'AadiSharma49'
const OUT = new URL('../src/data/starred.js', import.meta.url)
const PICTURES = new URL('../public/work/auto/', import.meta.url)
const headers = { accept: 'application/vnd.github.star+json', 'user-agent': 'portfolio-refresh', ...(process.env.GITHUB_TOKEN && { authorization: `Bearer ${process.env.GITHUB_TOKEN}` }) }
const ask = async (path, missing) => {
  const res = await fetch(`https://api.github.com/${path}`, { headers, signal: AbortSignal.timeout(20_000) })
  if (res.status === 404 && missing !== undefined) return missing
  if (!res.ok) throw new Error(`${res.status} from ${path}`)
  return res.json()
}
const text = async (path) => Buffer.from((await ask(path, { content: '' })).content ?? '', 'base64').toString('utf8')

// Newest stars first. 300 is far more than I give in the time this looks back.
const stars = []
for (let page = 1; page <= 3; page++) {
  const got = await ask(`users/${USER}/starred?per_page=100&page=${page}`)
  stars.push(...got)
  if (got.length < 100) break
}

const byHand = new Set(mine.map((p) => p.repo.toLowerCase()))
const ids = new Set(mine.map((p) => p.id))
const found = []
for (const star of stars) {
  const { repo } = star
  if (repo.owner.login !== USER || byHand.has(repo.name.toLowerCase())) continue
  const no = problem(star, USER)
  if (no) { console.log(`Skipped ${repo.name}: ${no}.`); continue }
  const at = `repos/${repo.full_name}`
  const [languages, readme, pkg, requirements] = await Promise.all([ask(`${at}/languages`), text(`${at}/readme`), text(`${at}/contents/package.json`), text(`${at}/contents/requirements.txt`)])
  let packageJson = {}
  try { packageJson = JSON.parse(pkg) } catch { /* no package.json, or a broken one */ }
  const project = toProject({ repo, readme, languages, packageJson, requirements })
  if (!project) { console.log(`Skipped ${repo.name}: no description and no README text.`); continue }
  if (ids.has(project.id)) continue
  ids.add(project.id)
  found.push(project)
}

const file = (path) => new URL(`../public${path}`, import.meta.url)
const need = found.filter((p) => ![p.image, p.phone, p.icon].every((f) => existsSync(file(f))))
const failed = new Set()
if (need.length) {
  const { chromium } = await import('playwright-core')
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'chrome' })
  await mkdir(PICTURES, { recursive: true })
  for (const p of need) {
    try {
      const shoot = async (options, path) => {
        const page = await browser.newPage({ colorScheme: 'dark', ...options })
        // Free hosts sleep, so the first answer can be slow.
        const res = await page.goto(p.url, { waitUntil: 'load', timeout: 90_000 })
        if (!res?.ok()) throw new Error(`the site answered ${res?.status()}`)
        await page.waitForTimeout(3000)
        await page.screenshot({ path: fileURLToPath(file(path)), type: 'jpeg', quality: 80 })
        return page
      }
      const page = await shoot({ viewport: { width: 1600, height: 749 } }, p.image)
      const icon = await page.evaluate(() => (document.querySelector('link[rel="apple-touch-icon"], link[rel~="icon"][type="image/svg+xml"], link[rel~="icon"]') ?? {}).href ?? '')
      await page.close()
      await (await shoot({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 520 / 390, isMobile: true, hasTouch: true }, p.phone)).close()
      // The site's own icon, or its first letter if there is none.
      const tile = await browser.newPage({ viewport: { width: 160, height: 160 } })
      await tile.setContent('<body style="margin:0;display:grid;place-items:center;height:160px;background:#fff;color:#005fd6;font:700 96px system-ui"></body>')
      await tile.evaluate(async ({ icon, letter }) => {
        const img = new Image(160, 160)
        img.src = icon
        try { await img.decode(); document.body.append(img) } catch { document.body.textContent = letter }
      }, { icon, letter: p.name[0] })
      await tile.screenshot({ path: fileURLToPath(file(p.icon)) })
      await tile.close()
    } catch (e) {
      failed.add(p.id)
      console.log(`Skipped ${p.name} for now: ${e.message.split('\n')[0]}`)
    }
  }
  await browser.close()
}

const list = found.filter((p) => !failed.has(p.id))
const used = new Set(list.flatMap((p) => [p.image, p.phone, p.icon]))
if (existsSync(PICTURES)) for (const f of await readdir(PICTURES)) if (!used.has(`/work/auto/${f}`)) await rm(new URL(f, PICTURES))

if (JSON.stringify(list) === JSON.stringify(old)) console.log(`No change: ${list.length} starred projects.`)
else {
  await writeFile(OUT, `// Generated by scripts/starred.mjs: my own repos that I starred on GitHub. Do not edit by hand.\nexport default ${JSON.stringify(list, null, 2)};\n`)
  console.log(`Starred projects now: ${list.map((p) => p.name).join(', ') || 'none'}.`)
}
