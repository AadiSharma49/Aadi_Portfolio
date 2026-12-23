// My three portfolios, drawn in code. Each fills a 1440 x 810 frame.
import { SHARDS } from '../lib/ui.jsx'

const frame = { viewBox: '0 0 1440 810', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': true }
const body = '"Hanken Grotesk Variable", system-ui, sans-serif'
const display = '"Archivo Variable", "Arial Black", sans-serif'
const inter = '"Inter Variable", system-ui, sans-serif'

export const Gen1 = (props) => (
  <svg {...frame} {...props}>
    <defs>
      <radialGradient id="g1a" cx="0" cy="0.35" r="0.75"><stop offset="0" stopColor="#050a4e" /><stop offset="1" stopColor="#050a4e" stopOpacity="0" /></radialGradient>
      <radialGradient id="g1b" cx="1" cy="0.4" r="0.75"><stop offset="0" stopColor="#2b0346" /><stop offset="1" stopColor="#2b0346" stopOpacity="0" /></radialGradient>
      <clipPath id="g1c"><rect x="750" y="225" width="440" height="440" rx="28" /></clipPath>
    </defs>
    <rect width="1440" height="810" fill="#010108" /><rect width="1440" height="810" fill="url(#g1a)" /><rect width="1440" height="810" fill="url(#g1b)" />
    <rect x="430" y="20" width="580" height="54" rx="9" fill="#05050c" stroke="#33333f" strokeWidth="2" />
    <g fill="#fff" fontFamily={body} fontWeight="700">
      <g fontSize="18">{['Home', 'About', 'Skills', 'Projects', 'Contact'].map((t, i) => <text key={t} x={515 + i * 84}>{<tspan y="53">{t}</tspan>}</text>)}</g>
      <text x="190" y="325" fontSize="88">Aaditya</text><text x="190" y="408" fontSize="88">Sharma</text>
      <text x="190" y="472" fontSize="36" fontWeight="500">Hello there! 👋</text>
      <g fontSize="24" fontWeight="400">{['I am a passionate Software Developer and', 'creating beautiful and functional Web', 'Applications. I like gaming, open-source', 'contributions, and learning new things.'].map((t, i) => <text key={t} x="190" y={524 + i * 33}>{t}</text>)}</g>
    </g>
    <rect x="190" y="655" width="206" height="52" rx="12" fill="#fff" /><text x="293" y="688" textAnchor="middle" fontSize="19" fontWeight="600" fontFamily={body} fill="#111">Download Resume</text>
    <g clipPath="url(#g1c)">
      <rect x="750" y="225" width="440" height="440" fill="#8e1420" /><rect x="750" y="225" width="120" height="440" fill="#5c0c15" /><circle cx="1130" cy="300" r="42" fill="#e8a04a" opacity="0.5" />
      <path d="M800 700q20-130 170-140q150 10 170 140z" fill="#e9e9f0" /><path d="M905 560q65 70 130 0l12 20q-77 80-154 0z" fill="#27407c" />
      <rect x="930" y="500" width="80" height="80" rx="30" fill="#dba27d" /><ellipse cx="970" cy="430" rx="88" ry="108" fill="#efb994" />
      <path d="M872 425q-22-140 98-138q128-4 100 138q-14-62-44-78q-70 24-118-8q-28 24-36 86z" fill="#1c1514" />
      <g fill="none" stroke="#15110f" strokeWidth="7"><rect x="897" y="405" width="62" height="50" rx="20" /><rect x="981" y="405" width="62" height="50" rx="20" /><path d="M959 425h22M938 496q32 24 64 0" /></g>
      <circle cx="928" cy="430" r="7" /><circle cx="1012" cy="430" r="7" />
    </g>
  </svg>
)

// An icosahedron with every face split in four, turned a little and laid flat.
const globe = (() => {
  const f = (1 + Math.sqrt(5)) / 2
  const unit = (p) => { const l = Math.hypot(...p); return p.map((c) => c / l) }
  const base = [-1, 1].flatMap((a) => [-f, f].flatMap((b) => [[0, a, b], [a, b, 0], [b, 0, a]])).map(unit)
  const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
  const points = [...base]
  base.forEach((a, i) => base.slice(i + 1).forEach((b) => { if (gap(a, b) < 1.1) points.push(unit([a[0] + b[0], a[1] + b[1], a[2] + b[2]])) }))
  const flat = points.map(([x, y, z]) => { const u = x * 0.87 + z * 0.5; const w = z * 0.87 - x * 0.5; return [790 + u * 262, 372 + (y * 0.94 - w * 0.34) * 262] })
  let d = ''
  points.forEach((a, i) => points.forEach((b, j) => { if (j > i && gap(a, b) < 0.65) d += `M${flat[i].map(Math.round)}L${flat[j].map(Math.round)}` }))
  return d
})()

export const Gen2 = (props) => (
  <svg {...frame} {...props}>
    <rect width="1440" height="810" fill="#0a0a0a" /><path d="M0 62H1440" stroke="#222" strokeWidth="1.5" />
    <path d={globe} stroke="#a8a8a8" strokeWidth="1.6" fill="none" opacity="0.75" />
    <g fill="#ededed" fontFamily={inter}>
      <text x="240" y="38" fontSize="16" fontWeight="600">Aaditya Sharma</text>
      <g fontSize="16" fill="#a1a1a1">{['Projects', 'Experience', 'Skills', 'Contact'].map((t, i) => <text key={t} x={610 + i * 100} y="38">{t}</text>)}</g>
      <text x="240" y="222" fontSize="14" letterSpacing="4" fill="#a1a1a1" fontFamily='"JetBrains Mono Variable", monospace'>FULL-STACK &amp; AI DEVELOPER</text>
      <text x="237" y="302" fontSize="66" fontWeight="650" letterSpacing="-2">Aaditya Sharma</text>
      <g fontSize="20" fill="#a1a1a1"><text x="240" y="358">I build and ship production AI systems independently, from</text><text x="240" y="387">RAG pipelines to desktop apps.</text></g>
      <rect x="240" y="425" width="128" height="44" rx="6" /><text x="304" y="453" fontSize="16" fill="#0a0a0a" textAnchor="middle">View Projects</text>
      <g fill="none" stroke="#333" strokeWidth="1.5"><rect x="382" y="425" width="84" height="44" rx="6" /><rect x="480" y="425" width="96" height="44" rx="6" /></g>
      <g fontSize="16" textAnchor="middle"><text x="424" y="453">GitHub</text><text x="528" y="453">LinkedIn</text></g>
    </g>
  </svg>
)

const STARS = Array.from({ length: 90 }, (_, i) => [(i * 397.7) % 1440, (i * 151.3) % 330, 0.7 + (i % 4) * 0.4])

export const Gen3 = (props) => (
  <svg {...frame} {...props}>
    <defs>
      <linearGradient id="g3a" x2="0" y2="1"><stop offset="0" stopColor="#5c1722" /><stop offset="0.3" stopColor="#1a0a0f" /><stop offset="1" stopColor="#0b0507" /></linearGradient>
      <radialGradient id="g3b" cx="0.5" cy="0.5" r="0.5"><stop offset="0.93" stopColor="#0c1512" /><stop offset="0.965" stopColor="#57c6b0" /><stop offset="0.98" stopColor="#d08a3c" stopOpacity="0.7" /><stop offset="1" stopColor="#d08a3c" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width="1440" height="810" fill="url(#g3a)" />
    <g fill="#fff">{STARS.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} opacity={0.35 + (i % 3) * 0.25} />)}</g>
    <circle cx="800" cy="2010" r="1850" fill="url(#g3b)" />
    <g fill="#f3b562">{STARS.map(([x, y, r], i) => <circle key={i} cx={(x * 1.7) % 1440} cy={430 + y * 1.1} r={r} opacity="0.7" />)}</g>
    <ellipse cx="1090" cy="430" rx="345" ry="92" transform="rotate(-14 1090 430)" fill="none" stroke="#e4cfd3" strokeWidth="5" strokeDasharray="1 9" strokeLinecap="round" opacity="0.7" />
    <g transform="translate(860 170) scale(2.05) translate(-236 -236)">
      {SHARDS.map((s) => <g key={s[0].join()}><polygon points={s.map(([x, y]) => `${x + 7},${y + 3}`).join(' ')} fill="#7d2032" /><polygon points={s.map((p) => p.join()).join(' ')} fill="#dfe6ee" /></g>)}
    </g>
    <g fill="#f4eeef">
      <g fontFamily={display} fontWeight="850" fontSize="146" letterSpacing="-6" style={{ fontStretch: '125%' }}><text x="70" y="268">Aaditya</text><text x="140" y="390">Sharma</text></g>
      <text x="76" y="462" fontSize="31" fontWeight="650" fontFamily={display}>I build AI apps and ship them on my own.</text>
      <path d="M96 510H300L275 562H71z" /><text x="186" y="544" fontSize="20" fontWeight="650" textAnchor="middle" fill="#1d0e12" fontFamily={body}>See what I made</text>
    </g>
  </svg>
)
