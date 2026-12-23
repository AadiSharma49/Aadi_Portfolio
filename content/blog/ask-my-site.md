---
title: My portfolio answers questions from AI agents
date: 2026-12-23
description: How a small MCP server works, with the real one on this page. Ask it something and watch where the answer comes from.
short: This site has an MCP server, so tools like Claude Code can ask it what I know. It's about 120 lines with no SDK, because MCP is mostly JSON messages with a fixed shape. The hard part wasn't the protocol. It was making it say "not listed" instead of guessing.
---

People ask AI to read CVs now. So I gave mine something better to read than a PDF. This is the real server behind this site, not a recording. Type a few skills and send.

::network::

Every line you see is a real link. If RAG lights up through Mnemo, that's because Mnemo uses it.

## What MCP is, quickly

MCP is a standard way for an AI tool to ask another program for something. The AI says "what can you do?", gets a list of tools back, and then calls one. The messages are plain JSON.

Asking my site about two skills looks like this:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "match_skills",
    "arguments": { "skills": ["RAG", "Kubernetes"] }
  }
}
```

## You can write one without an SDK

There's a good SDK for this. But for four tools that only read data, the server is a function that takes a message and returns a message. This is the shape of mine, shortened:

```js
export function handleRpc({ id, method, params }) {
  switch (method) {
    case "initialize": return ok(id, { protocolVersion, capabilities, serverInfo });
    case "tools/list": return ok(id, { tools });
    case "tools/call": return ok(id, run(params.name, params.arguments));
    default:           return fail(id, -32601, "Method not found");
  }
}
```

The full file is about 120 lines, and you can read [all of it on GitHub](https://github.com/AadiSharma49/Aadi_Portfolio/blob/main/src/agent/mcp.js).

## The hard part is saying no

A tool like this is useless if it says yes to everything. So:

- Kubernetes isn't in my skills, and it says "not listed". It doesn't tell you I'm a fast learner.
- "Java" must not match JavaScript, and "C" must not match C++. Both have a test.
- When it says yes, it has to name the project or the job.

Try to catch it out in the box above.

## Connect your own agent

If you use Claude Code, this adds my site to it:

```bash
claude mcp add --transport http aaditya https://aadi-dev-aadisharma49s-projects.vercel.app/api/mcp
```

Then ask "does Aaditya know FastAPI?" and see what it says.
