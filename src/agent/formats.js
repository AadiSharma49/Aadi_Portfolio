// Machine-readable forms of the profile. Pure functions, shared by the build,
// the MCP endpoint and the agent view of the site.
import { SITE, person, projects, experience, education, skillGroups, skills, skillName, usedBy } from "../data/profile.js";
import live from "../data/live.js";

const abs = (path) => (path.startsWith("/") ? SITE + path : path);
const repoUrl = (p) => `${person.links.github}/${p.repo}`;

export function profileJson() {
  return {
    updated: live.checked,
    person: { ...person, resume: abs(person.resume), website: SITE },
    projects: projects.map((p) => ({
      id: p.id,
      name: p.name,
      kind: p.kind,
      status: p.status,
      summary: p.description,
      highlights: p.points,
      stack: p.stack.map(skillName),
      builtWith: p.tools.map(skillName),
      url: p.url,
      source: repoUrl(p),
      npm: p.npm,
      screenshot: abs(p.image),
      lastPush: live.projects[p.id]?.pushed ?? null,
    })),
    experience,
    education,
    skills: Object.fromEntries(skillGroups.map((g) => [g.name, g.skills.map((s) => s.name)])),
    openSource: live.merged,
    otherRepositories: live.more,
  };
}

/** One row per project, one column per skill that a project uses. 1 = used. */
export function skillMatrix() {
  const columns = skills.filter((s) => projects.some((p) => usedBy(p).includes(s.id)));
  return {
    description: "Binary project-by-skill matrix. rows[i].bits[j] is 1 when project i uses columns[j].",
    columns: columns.map((s) => s.name),
    rows: projects.map((p) => ({
      project: p.name,
      bits: columns.map((s) => (usedBy(p).includes(s.id) ? 1 : 0)),
    })),
  };
}

export function llmsTxt() {
  const list = (items) => items.map((i) => `- ${i}`).join("\n");
  return `# ${person.name}

> ${person.role}. ${person.location}. ${person.summary}

Last refreshed: ${live.checked}

## Contact

${list([`Email: ${person.email}`, `Resume: ${abs(person.resume)}`, ...Object.entries(person.links).map(([k, v]) => `${k}: ${v}`)])}

## Projects

${projects
  .map(
    (p) => `### ${p.name}: ${p.kind} (${p.status})

${p.description}

${list([...p.points, `Stack: ${p.stack.map(skillName).join(", ")}`, ...(p.tools.length ? [`AI tools I built it with: ${p.tools.map(skillName).join(", ")}`] : []), `Site: ${p.url}`, `Source: ${repoUrl(p)}`])}`,
  )
  .join("\n\n")}

## Experience

${experience.map((e) => `### ${e.role}, ${e.org} (${e.from} to ${e.to})\n\n${list(e.points)}`).join("\n\n")}

## Education

${list(education.map((e) => `${e.title}, ${e.school} (${e.from} to ${e.to}). ${e.note}`))}

## Skills

${list(skillGroups.map((g) => `${g.name}: ${g.skills.map((s) => s.name).join(", ")}`))}

## Merged open-source pull requests (${live.merged.count})

${list(live.merged.items.map((i) => `[${i.title}](${i.url}) in ${i.repo}`))}

## For agents

${list([
    `Structured profile: ${SITE}/profile.json`,
    `Project-by-skill matrix of 0s and 1s: ${SITE}/skills-matrix.json`,
    `Summary as 8-bit binary: ${SITE}/profile.bits.txt`,
    `MCP endpoint (Streamable HTTP): ${SITE}/api/mcp`,
  ])}
`;
}

export const toBits = (text) => [...new TextEncoder().encode(text)].map((b) => b.toString(2).padStart(8, "0"));
export const fromBits = (bits) =>
  new TextDecoder().decode(Uint8Array.from(bits.trim().split(/\s+/), (b) => parseInt(b, 2)));

export const bitsSource = () =>
  `${person.name}. ${person.role}. ${person.location}. ${person.email}. ` +
  projects.map((p) => `${p.name}: ${p.line || p.description}`).join(" ");

export function profileBits() {
  const bytes = toBits(bitsSource());
  const lines = [];
  for (let i = 0; i < bytes.length; i += 8) lines.push(bytes.slice(i, i + 8).join(" "));
  return lines.join("\n") + "\n";
}

export function jsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    dateModified: live.checked,
    mainEntity: {
      "@type": "Person",
      name: person.name,
      jobTitle: person.role,
      description: person.summary,
      email: `mailto:${person.email}`,
      url: SITE,
      address: { "@type": "PostalAddress", addressLocality: "Jaipur", addressCountry: "IN" },
      sameAs: Object.values(person.links),
      alumniOf: education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.school })),
      knowsAbout: skills.map((s) => s.name),
    },
  };
}

/** Files served from the site root. */
export const agentFiles = () => ({
  "llms.txt": llmsTxt(),
  "profile.json": JSON.stringify(profileJson(), null, 2),
  "skills-matrix.json": JSON.stringify(skillMatrix()),
  "profile.bits.txt": profileBits(),
  "robots.txt": `User-agent: *\nAllow: /\n\n# Agents: start at ${SITE}/llms.txt\nSitemap: ${SITE}/sitemap.xml\n`,
  "sitemap.xml": `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${["/", "/?view=agent"]
    .map((u) => `<url><loc>${SITE}${u}</loc><lastmod>${live.checked}</lastmod></url>`)
    .join("")}</urlset>\n`,
});
