import { Gen1, Gen2, Gen3 } from './Sites.jsx'

const cut = (from, to) => ({ clipPath: `polygon(${from + 26.25}% 0, ${to + 26.25}% 0, ${to}% 100%, ${from}% 100%)` })

// A picture for each kind of post, drawn in code and named after the thing you can play with in it.
const ART = {
  generations: () => <><Gen1 style={cut(-60, 20)} /><Gen2 style={cut(20.6, 53)} /><Gen3 style={cut(53.6, 130)} /></>,
  network: () => (
    <svg viewBox="0 0 600 315">
      <g stroke="#f4eeef" opacity="0.28" fill="none">{[60, 110, 158, 206, 254].map((y) => <path key={y} d={`M250 158C310 158 310 ${y} 370 ${y}M370 ${y}C440 ${y} 440 ${315 - y} 520 ${315 - y}`} />)}</g>
      <path d="M60 158H250C310 158 310 60 370 60C440 60 440 110 520 110M250 158H370C440 158 440 206 520 206" stroke="#f0714c" strokeWidth="3" fill="none" />
      <g fill="#f0714c"><circle cx="60" cy="158" r="11" /><circle cx="155" cy="158" r="15" /><circle cx="250" cy="158" r="9" /><circle cx="370" cy="60" r="8" /><circle cx="370" cy="158" r="8" /><circle cx="520" cy="110" r="6" /><circle cx="520" cy="206" r="6" /></g>
      <g fill="#0b0507" stroke="#f4eeef" strokeWidth="1.5">{[110, 206, 254].map((y) => <circle key={y} cx="370" cy={y} r="7" />)}</g>
    </svg>
  ),
  learner: () => (
    <svg viewBox="0 0 600 315" fontFamily='"Hanken Grotesk Variable", sans-serif' fill="#f4eeef">
      {[['By hand', 5, 0], ['Guessing', 29, 44], ['Learned, checked', 7, 1]].map(([name, knew, lies], i) => (
        <g key={name} transform={`translate(50 ${50 + i * 82})`}><text fontSize="22" fontWeight="700">{name}</text><rect y="13" width={knew * 11} height="13" /><rect y="31" width={Math.max(2, lies * 11)} height="13" fill="#f0714c" /></g>
      ))}
    </svg>
  ),
  week: () => (
    <svg viewBox="0 0 600 315">
      {[1, 3, 2, 0, 5, 7, 4].flatMap((n, d) => Array.from({ length: n }, (_, k) => <path key={`${d}-${k}`} d={`M${70 + d * 68} ${238 - k * 29}h44l-10 20h-44z`} fill={['#f0714c', '#4d8fb8', '#b99a2e'][(d + k) % 3]} />))}
      <path d="M48 268H552" stroke="#f4eeef" strokeWidth="2" />
    </svg>
  ),
}

export default function Cover({ post }) {
  const Art = ART[post.parts.find((x) => x.play)?.play]
  if (post.cover) return <img className="cover" src={post.cover} width="1200" height="630" alt="" loading="lazy" />
  return Art ? <div className="cover" aria-hidden="true"><Art /></div> : null
}
