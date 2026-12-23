// How the site learns new names for my skills. Pure functions; scripts/learn.mjs does the fetching.
import { skills } from "../data/profile.js";
import { findSkill, norm } from "./match.js";

// The Stack Overflow tag for each skill, where the name differs from the id.
export const TAGS = {
  gemini: "google-gemini", openai: "openai-api", huggingface: "huggingface-transformers", rag: "retrieval-augmented-generation", mcp: "model-context-protocol",
  claudecode: "claude-code", cursor: "cursor-ai", cpp: "c++", react: "reactjs", nextjs: "next.js", tailwind: "tailwind-css", nodejs: "node.js",
  socketio: "socket.io", babel: "babeljs", githubactions: "github-actions", codex: "openai-codex",
};
export const tagOf = (id) => TAGS[id] ?? id;
const MIN_USED = 10;

// "javascript-dom" is a part of JavaScript, not another name for it. "npmjs" is npm.
const isPart = (q, id) => {
  const own = norm(skills.find((s) => s.id === id).name);
  return q !== own && q.includes(own) && q.length - own.length > 2;
};

/**
 * Decides which proposed names to keep. A name is kept only if people really use it,
 * it points at one skill, and it is not the name of something else.
 * `proposals`: [{ name, tag, used }]. `others`: names of things in their own right.
 */
export function judge(proposals, others) {
  const skillOfTag = new Map(skills.map((s) => [tagOf(s.id), s.id]));
  const taken = new Set(others.filter((t) => !skillOfTag.has(t)).map(norm));
  const targets = new Map();
  for (const p of proposals) targets.set(norm(p.name), new Set([...(targets.get(norm(p.name)) ?? []), p.tag]));
  const kept = {};
  const refused = [];
  let known = 0;
  for (const p of proposals) {
    const q = norm(p.name);
    const id = skillOfTag.get(p.tag);
    if (!id || !q) continue;
    const now = findSkill(p.name);
    if (now?.id === id) { known++; continue }
    const why = now ? `already means ${now.name}`
      : p.used < MIN_USED ? `used only ${p.used} times`
      : targets.get(q).size > 1 ? "means more than one thing"
      : q.length < 2 || taken.has(q) ? "is the name of something else"
      : isPart(q, id) ? "is a part of it, not a name for it"
      : null;
    if (why) refused.push({ name: p.name, skill: id, why });
    else kept[q] = id;
  }
  return { kept: Object.fromEntries(Object.entries(kept).sort()), refused, known };
}

/** The easy way, for comparison: any overlap of three letters or more counts as knowing it. */
export function guess(query) {
  const q = norm(query);
  const sure = findSkill(query);
  if (sure || q.length < 3) return sure;
  return skills.find((s) => { const n = norm(s.name); return n.length > 2 && (q.includes(n) || n.includes(q)); }) ?? null;
}

/** Marks a matcher. `yes`: [name, skill id] it should know. `no`: names it must not claim. */
export function mark(find, exam) {
  const right = exam.yes.filter(([name, id]) => find(name)?.id === id);
  const wrong = exam.no.filter((name) => find(name));
  return { found: right.length, of: exam.yes.length, falseClaims: wrong.length, traps: exam.no.length, wrong, missed: exam.yes.filter((y) => !right.includes(y)).map(([n]) => n) };
}
