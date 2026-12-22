// A small MCP server for this portfolio: JSON-RPC 2.0, no SDK, no state.
// `handleRpc` is pure, so the endpoint, the tests and the page share it.
import { person, projects, experience, skills } from "../data/profile.js";
import { profileJson } from "./formats.js";

const PROTOCOLS = ["2025-06-18", "2025-03-26"];

// Other names people use for the same skill.
const ALIASES = {
  "next": "nextjs", "node": "nodejs", "postgres": "postgresql", "js": "javascript", "ts": "typescript",
  "py": "python", "tailwind": "tailwind", "modelcontextprotocol": "mcp", "retrievalaugmentedgeneration": "rag",
  "vectorsearch": "pgvector", "claude": "claudecode", "reactjs": "react", "c": null,
};
const norm = (s) => String(s).toLowerCase().replace(/\+/g, "p").replace(/[^a-z0-9]/g, "");

function findSkill(query) {
  const q = norm(query);
  if (!q) return null;
  const id = q in ALIASES ? ALIASES[q] : q;
  return skills.find((s) => s.id === id || norm(s.name) === q) ?? null;
}

/** Evidence for each requested skill. Says "not listed" instead of guessing. */
export function matchSkills(requested) {
  const results = requested.map((query) => {
    const skill = findSkill(query);
    if (!skill) return { query, listed: false, projects: [], experience: [] };
    const word = new RegExp(`(^|[^a-z0-9])${skill.name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`);
    return {
      query,
      listed: true,
      skill: skill.name,
      projects: projects.filter((p) => p.stack.includes(skill.id)).map((p) => p.name),
      experience: experience.filter((e) => e.points.some((t) => word.test(t.toLowerCase()))).map((e) => e.org),
    };
  });
  return { matched: results.filter((r) => r.listed).length, of: results.length, results };
}

const TOOLS = [
  {
    name: "get_profile",
    description: `Everything public about ${person.name}: summary, projects, experience, education, skills and contact.`,
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    run: () => profileJson(),
  },
  {
    name: "get_project",
    description: "Details of one project: what it does, how it was built, stack and links.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string", enum: projects.map((p) => p.id) } },
      required: ["id"],
      additionalProperties: false,
    },
    run: ({ id }) => {
      const project = profileJson().projects.find((p) => p.id === id);
      if (!project) throw new Error(`Unknown project. Use one of: ${projects.map((p) => p.id).join(", ")}`);
      return project;
    },
  },
  {
    name: "match_skills",
    description:
      "Check a list of required skills against real evidence. Returns the projects and jobs that used each one, and says so when a skill is not listed.",
    inputSchema: {
      type: "object",
      properties: { skills: { type: "array", items: { type: "string" }, minItems: 1, maxItems: 40 } },
      required: ["skills"],
      additionalProperties: false,
    },
    run: ({ skills: list }) => {
      if (!Array.isArray(list) || !list.length || list.length > 40 || list.some((s) => typeof s !== "string" || s.length > 80)) {
        throw new Error("`skills` must be a list of 1 to 40 short strings.");
      }
      return matchSkills(list);
    },
  },
];

const ok = (id, result) => ({ jsonrpc: "2.0", id, result });
const fail = (id, code, message) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });

/** Returns a JSON-RPC response, or null for a notification. */
export function handleRpc(msg) {
  if (!msg || typeof msg !== "object" || Array.isArray(msg) || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
    return fail(null, -32600, "Invalid request");
  }
  const { id, method, params = {} } = msg;
  if (id === undefined) return null;

  switch (method) {
    case "initialize":
      return ok(id, {
        protocolVersion: PROTOCOLS.includes(params?.protocolVersion) ? params.protocolVersion : PROTOCOLS[0],
        capabilities: { tools: {} },
        serverInfo: { name: "aaditya-sharma", version: "1.0.0" },
        instructions: `Answers questions about ${person.name}, ${person.role}. Use match_skills to check fit for a role.`,
      });
    case "ping":
      return ok(id, {});
    case "tools/list":
      return ok(id, { tools: TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) });
    case "tools/call": {
      const tool = TOOLS.find((t) => t.name === params?.name);
      if (!tool) return fail(id, -32602, `Unknown tool: ${params?.name}`);
      try {
        return ok(id, { content: [{ type: "text", text: JSON.stringify(tool.run(params.arguments ?? {}), null, 2) }] });
      } catch (err) {
        return ok(id, { isError: true, content: [{ type: "text", text: err.message }] });
      }
    }
    default:
      return fail(id, -32601, `Method not found: ${method}`);
  }
}
