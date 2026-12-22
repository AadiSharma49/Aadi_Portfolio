import {
  SiGooglegemini, SiOpenai, SiHuggingface, SiClaude, SiTypescript, SiJavascript, SiPython, SiCplusplus,
  SiReact, SiNextdotjs, SiTailwindcss, SiElectron, SiNodedotjs, SiExpress, SiFastapi, SiPostgresql, SiRedis,
  SiMongodb, SiPrisma, SiFirebase, SiSupabase, SiSocketdotio, SiWebrtc, SiGit, SiGithub, SiGithubactions,
  SiDocker, SiVercel, SiNpm, SiBabel,
} from 'react-icons/si'
import { TbDatabase, TbDatabaseSearch, TbVectorTriangle } from 'react-icons/tb'
import { usePrefs } from './prefs.js'
import { siCursor, siModelcontextprotocol, siOpenrouter, siOpencode, siDeepseek } from 'simple-icons'

const from = (icon) => {
  const Logo = (props) => <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" {...props}><path d={icon.path} /></svg>
  return Logo
}

// [logo, brand colour, colour on dark if the first is too dark to see].
// No colour means the brand's mark is black, or white on dark.
const LOGOS = {
  gemini: [SiGooglegemini, '#4285f4'], openai: [SiOpenai], openrouter: [from(siOpenrouter), '#64748b'],
  huggingface: [SiHuggingface, '#e8a900'], mcp: [from(siModelcontextprotocol)], rag: [TbDatabaseSearch, '#6b1d2b', '#e58a9a'],
  pgvector: [TbVectorTriangle, '#4169e1', '#7d9bf5'], claudecode: [SiClaude, '#d97757'], codex: [SiOpenai],
  opencode: [from(siOpencode)], cursor: [from(siCursor)], deepseek: [from(siDeepseek), '#4d6bfe'],
  typescript: [SiTypescript, '#3178c6'], javascript: [SiJavascript, '#c9a800'], python: [SiPython, '#3776ab', '#62a5df'],
  cpp: [SiCplusplus, '#00599c', '#5aa9e6'], sql: [TbDatabase, '#4a5a68', '#a9bccb'], react: [SiReact, '#0f9bbf'], nextjs: [SiNextdotjs],
  tailwind: [SiTailwindcss, '#06a5c4'], electron: [SiElectron, '#2f7d8c'], nodejs: [SiNodedotjs, '#4c9a40'],
  express: [SiExpress], fastapi: [SiFastapi, '#009688'], postgresql: [SiPostgresql, '#4169e1', '#7d9bf5'], redis: [SiRedis, '#e0382b'],
  mongodb: [SiMongodb, '#3f9a45'], prisma: [SiPrisma, '#2d3748', '#c3cfdf'], firebase: [SiFirebase, '#dd6b00'],
  supabase: [SiSupabase, '#2ba56f'], socketio: [SiSocketdotio], webrtc: [SiWebrtc, '#333333', '#d8d8d8'], git: [SiGit, '#f05032'],
  github: [SiGithub], githubactions: [SiGithubactions, '#2088ff'], docker: [SiDocker, '#2496ed'], vercel: [SiVercel],
  npm: [SiNpm, '#cb3837'], babel: [SiBabel, '#b59b00'],
}

export function Logo({ id, mono = false }) {
  const [Icon, light, dark = light] = LOGOS[id]
  const { theme } = usePrefs()
  const color = mono ? undefined : theme === 'dark' ? dark : light
  return <Icon aria-hidden="true" style={color && { color }} />
}
