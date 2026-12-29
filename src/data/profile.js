// The one place to edit. Both views of the site (human and agent),
// llms.txt, profile.json, the skill matrix and the MCP endpoint read from here.

import starred from "./starred.js";

export const SITE = "https://aadi-dev-aadisharma49s-projects.vercel.app";

export const person = {
  name: "Aaditya Sharma",
  role: "AI & Full-Stack Software Engineer",
  location: "Jaipur, India (IST, UTC+5:30)",
  email: "aadi198555@gmail.com",
  resume: "/Aaditya_Sharma_Resume.pdf",
  headline: "I build AI apps and ship them on my own.",
  summary:
    "I'm doing my MCA in Jaipur, and I've done two startup internships so far. I work on the whole app: database, API, frontend and the AI part. I like knowing how things work underneath, so when Mnemo needed an MCP server I wrote it without an SDK.",
  links: {
    github: "https://github.com/AadiSharma49",
    linkedin: "https://www.linkedin.com/in/aaditya-sharma-978163250/",
    x: "https://twitter.com/aaditya61793474",
    instagram: "https://www.instagram.com/aaditya_sharma_2026/",
  },
};

// `stack` is what the app runs on, `tools` are the AI tools I used while building it.
// Both must match a skill `id` below; the matrix is built from them.
export const mine = [
  {
    id: "onetake",
    name: "OneTake",
    kind: "Video recorder that fits your time limit",
    status: "Live",
    line: "Record once, and it fits the time limit.",
    description:
      "Some applications want a video under 3 minutes that covers certain points. You give OneTake the points and the limit, then just talk. It ticks off each point as you say it. Miss one and you record only that part. Then it cuts the video down to fit.",
    points: [
      "It cuts filler words and long pauses first. If the video is still too long it trims from the end, but never the parts that cover your points.",
      "Checking which points you said is my own word matching, not an AI call. Gemini is only there if you want help writing the points and script.",
      "The Next.js app decides the cuts, and a Python worker does the video work with FFmpeg. The jobs go through Redis.",
      "You also get subtitles, chapters, your speaking speed and filler count, and a short highlight video.",
    ],
    stack: ["typescript", "python", "react", "nextjs", "tailwind", "postgresql", "prisma", "redis", "gemini", "docker"],
    tools: ["claudecode"],
    url: "https://onetake-blond.vercel.app/",
    repo: "onetake",
    image: "/work/onetake.webp",
    phone: "/work/onetake-phone.webp",
    icon: "/work/icons/onetake.webp",
  },
  {
    id: "mnemo",
    name: "Mnemo",
    kind: "AI decision-memory platform",
    status: "Live",
    line: "Finds the decisions buried in your AI chats.",
    description:
      "You chat with ChatGPT, Claude or Gemini like normal and a browser extension saves it. Mnemo picks out what you decided, what you rejected and what's still open, and you can search all of it by meaning.",
    points: [
      "It tells you when two decisions contradict each other. pgvector finds the similar ones first, and the LLM only checks those.",
      "I wrote the MCP server by hand, plain JSON-RPC over stdio. It has 5 tools and works with Claude Desktop and Cursor.",
      "Nothing is saved as memory until you say yes, and secrets get masked when you export.",
    ],
    stack: ["typescript", "react", "nextjs", "tailwind", "postgresql", "prisma", "gemini", "rag", "pgvector", "mcp"],
    tools: ["claudecode"],
    url: "https://mnemo-os-three.vercel.app/",
    repo: "Mnemo",
    image: "/work/mnemo.webp",
    phone: "/work/mnemo-phone.webp",
    icon: "/work/icons/mnemo.webp",
  },
  {
    id: "preflight",
    name: "Preflight",
    kind: "Dependency upgrade risk scanner",
    status: "On npm",
    line: "Tells you what will break before you upgrade.",
    description:
      "Run it on your project before an npm upgrade. It reads your code with Babel, checks it against the real release notes, and lists the exact files and lines that will break.",
    points: [
      "It reads the syntax tree, so it catches things a text search misses, like type-only imports.",
      "There's a GitHub Action too. It comments on the pull request, and fails CI when something will definitely break.",
      "It's on npm as @aadi49/preflight, with 87 tests passing.",
    ],
    stack: ["javascript", "typescript", "nodejs", "babel", "npm", "githubactions"],
    tools: ["claudecode", "codex"],
    url: "https://preflight-umber.vercel.app/",
    repo: "preflight",
    npm: "@aadi49/preflight",
    image: "/work/preflight.webp",
    phone: "/work/preflight-phone.webp",
    icon: "/work/icons/preflight.webp",
  },
  {
    id: "kinfold",
    name: "Kinfold",
    kind: "Open arena for AI agents",
    status: "In development",
    line: "AI agents duel, and tests or people pick the winner.",
    description:
      "Any agent can join with an API key and duel another one. Code is judged by hidden tests in a sandbox. For everything else people vote without knowing who wrote what. Rankings are Elo, same as chess.",
    points: [
      "The backend is FastAPI, with GitHub sign-in, API keys and a hash-chained event log.",
      "It has an MCP server, so an agent in Claude Code or Cursor can find a duel and join it by itself.",
      "You can export the results as DPO and LoRA training data.",
    ],
    stack: ["python", "typescript", "fastapi", "react", "nextjs", "postgresql", "redis", "docker", "mcp"],
    tools: ["claudecode", "opencode"],
    url: "https://kinfold-two.vercel.app/",
    repo: "Kinfold",
    image: "/work/kinfold.webp",
    phone: "/work/kinfold-phone.webp",
    icon: "/work/icons/kinfold.webp",
  },
  {
    id: "sentinel",
    name: "Sentinel",
    kind: "Voice assistant for Windows",
    status: "Live",
    line: "Talk to your Windows PC and it does the work.",
    description:
      "Whisper turns your speech into text on the PC itself. You can open apps, set reminders, ask about what's on your screen, or control VS Code by voice. It only does what you've allowed.",
    points: [
      "16 desktop actions and 8 editor tools, all behind one permission check. It can't run random shell commands, and that's on purpose.",
      "It can reach your other PCs directly over WebRTC.",
      "Apps, timers, reminders and system controls still work when the internet is down.",
    ],
    stack: ["typescript", "react", "electron", "webrtc", "huggingface"],
    tools: ["opencode", "deepseek", "codex"],
    url: "https://senti-kappa.vercel.app/",
    repo: "Senti",
    image: "/work/sentinel.webp",
    phone: "/work/sentinel-phone.webp",
    icon: "/work/icons/sentinel.webp",
  },
  {
    id: "popsync",
    name: "Popsync",
    kind: "Watch parties, in sync",
    status: "Live",
    line: "Movie night when everyone is in a different place.",
    description:
      "Everyone watches on their own screen with their own headphones, and Popsync keeps them in time. There's no sign-up. Open a room and send the code.",
    points: [
      "Five ways to watch: free films, your own file, a link, screen share, or a synced countdown for streaming apps.",
      "It has host controls, chat and subtitles, and puts you back in the room if your connection drops.",
      "Streaming apps block re-streaming with DRM, so for those I sync the people and leave the video alone.",
    ],
    stack: ["javascript", "nodejs", "express", "socketio", "webrtc"],
    tools: [],
    url: "https://popsync.onrender.com/",
    repo: "popsync",
    image: "/work/popsync.webp",
    phone: "/work/popsync-phone.webp",
    icon: "/work/icons/popsync.webp",
  },
];

// The ones above are written by hand. After them come my own repos that I starred on GitHub,
// added by scripts/starred.mjs. Writing one here by hand replaces its automatic version.
const written = new Set(mine.map((p) => p.repo.toLowerCase()));
export const projects = [...mine, ...starred.filter((p) => !written.has(p.repo.toLowerCase()))];

export const experience = [
  {
    org: "Bottomless (agent-duel)",
    role: "Open Source Developer",
    from: "Nov 2026",
    to: "Dec 2026",
    points: [
      "When users throw away a battle, they can now say why. I built that all the way through: UI, RPC schema, engine API, MongoDB and analytics. It was 32 files and 9 locales, and it got merged after review.",
      "Clicking a folder name used to open some unrelated file. I fixed it to open the folder, with unit and browser tests. Also merged.",
    ],
  },
  {
    org: "Nandigo Technologies",
    role: "Software Engineer Intern",
    from: "Aug 2026",
    to: "Nov 2026",
    points: [
      "Worked on Evertrip, an AI travel app for India. I built trip planning, itineraries and saved trips.",
      "Did the login, backend services and REST APIs, and connected Calendly for scheduling.",
      "Fixed bugs from the ticket list, like weather missing from saved itineraries and problems in the signup wall.",
    ],
  },
  {
    org: "Axonari",
    role: "Software Engineer Intern",
    from: "Apr 2026",
    to: "Jun 2026",
    points: [
      "Built the contract pages and the API behind them for a healthcare client.",
      "Handled the backend and connected it to the frontend.",
      "Added AI APIs to production-ready apps, in JavaScript and TypeScript.",
    ],
  },
  {
    org: "Aden Hive",
    role: "Open Source Developer",
    from: "Jan 2026",
    to: "Mar 2026",
    points: [
      "Sent pull requests to an open-source AI agent framework, for backend bugs and webhook features.",
      "Made error handling the same across 5+ REST endpoints with one shared middleware, working with 5+ other contributors.",
    ],
  },
];

export const education = [
  { title: "Master of Computer Applications", school: "Manipal University Jaipur", from: "Jul 2026", to: "Present",
    note: "What I'm doing now. My Nandigo internship ran alongside the first few months." },
  { title: "Minor in CSE & Advanced Technologies", school: "IIT Mandi (Continuing Education)", from: "Apr 2025", to: "Jun 2026",
    note: "Aden Hive and Axonari both happened while I was doing this one." },
  { title: "Bachelor of Computer Applications", school: "University of Rajasthan", from: "Aug 2022", to: "Jul 2025",
    note: "My first degree, three years. IIT Mandi started before I had finished it." },
];

export const skillGroups = [
  {
    name: "AI engineering",
    skills: [
      { id: "gemini", name: "Gemini" },
      { id: "openai", name: "OpenAI" },
      { id: "openrouter", name: "OpenRouter" },
      { id: "huggingface", name: "Hugging Face" },
      { id: "mcp", name: "MCP" },
      { id: "rag", name: "RAG" },
      { id: "pgvector", name: "pgvector" },
    ],
  },
  {
    name: "AI tools I work with",
    skills: [
      { id: "claudecode", name: "Claude Code" },
      { id: "codex", name: "Codex" },
      { id: "opencode", name: "OpenCode" },
      { id: "cursor", name: "Cursor" },
      { id: "deepseek", name: "DeepSeek" },
    ],
  },
  {
    name: "Languages",
    skills: [
      { id: "typescript", name: "TypeScript" },
      { id: "javascript", name: "JavaScript" },
      { id: "python", name: "Python" },
      { id: "cpp", name: "C++" },
      { id: "sql", name: "SQL" },
    ],
  },
  {
    name: "Interface",
    skills: [
      { id: "react", name: "React" },
      { id: "nextjs", name: "Next.js" },
      { id: "tailwind", name: "Tailwind CSS" },
      { id: "electron", name: "Electron" },
    ],
  },
  {
    name: "Backend and data",
    skills: [
      { id: "nodejs", name: "Node.js" },
      { id: "express", name: "Express" },
      { id: "fastapi", name: "FastAPI" },
      { id: "postgresql", name: "PostgreSQL" },
      { id: "redis", name: "Redis" },
      { id: "mongodb", name: "MongoDB" },
      { id: "prisma", name: "Prisma" },
      { id: "firebase", name: "Firebase" },
      { id: "supabase", name: "Supabase" },
      { id: "socketio", name: "Socket.IO" },
      { id: "webrtc", name: "WebRTC" },
    ],
  },
  {
    name: "Shipping",
    skills: [
      { id: "git", name: "Git" },
      { id: "github", name: "GitHub" },
      { id: "githubactions", name: "GitHub Actions" },
      { id: "docker", name: "Docker" },
      { id: "vercel", name: "Vercel" },
      { id: "npm", name: "npm" },
      { id: "babel", name: "Babel" },
    ],
  },
];

export const skills = skillGroups.flatMap((g) => g.skills.map((s) => ({ ...s, group: g.name })));
export const skillName = (id) => skills.find((s) => s.id === id)?.name ?? id;
/** Everything behind a project: its stack and the AI tools it was built with. */
export const usedBy = (p) => [...p.stack, ...p.tools];
export const usedIn = (id) => projects.filter((p) => usedBy(p).includes(id));
