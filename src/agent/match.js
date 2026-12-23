// Finds which listed skill a word means. Pure, so the server, the learner and the experiment share it.
import { skills } from "../data/profile.js";

// Names I wrote by hand. What the site learns by itself is in src/data/learned.js.
const BY_HAND = {
  "next": "nextjs", "node": "nodejs", "postgres": "postgresql", "js": "javascript", "ts": "typescript",
  "py": "python", "tailwind": "tailwind", "modelcontextprotocol": "mcp", "retrievalaugmentedgeneration": "rag",
  "vectorsearch": "pgvector", "claude": "claudecode", "reactjs": "react", "c": null,
};

export const norm = (s) => String(s).toLowerCase().replace(/\+/g, "p").replace(/[^a-z0-9]/g, "");

/** `learned` maps a normalised name to a skill id. Names written by hand always win. */
export function findSkill(query, learned = {}) {
  const q = norm(query);
  if (!q) return null;
  const id = Object.hasOwn(BY_HAND, q) ? BY_HAND[q] : q;
  return skills.find((s) => s.id === id || norm(s.name) === q) ?? (id && Object.hasOwn(learned, q) ? skills.find((s) => s.id === learned[q]) : null) ?? null;
}
