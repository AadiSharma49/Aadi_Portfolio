# Aaditya Sharma, portfolio

One portfolio in three editions, built from one data file.

| Edition | URL | For |
| --- | --- | --- |
| Modern | `/` | People. NASA footage, a ringed 3D mark, and one planet per project |
| Classic | `/?view=classic` | The earlier portfolio on one page, with a moving star field. Prints cleanly |
| Machine | `/?view=machine` | Agents. A star chart of skills, a 0/1 matrix, JSON, binary text and an MCP server |

Live: https://aadi-dev-aadisharma49s-projects.vercel.app/

## Change the content

Edit `src/data/profile.js`. Every edition, `llms.txt`, `profile.json` and the MCP server read from it.
To replace the CV, overwrite `public/Aaditya_Sharma_Resume.pdf`.
Project images live in `public/work`.

## Write a blog post

Add a file to `content/blog`, for example `my-post.md`. The file name becomes the link: `/blog/my-post`.

```
---
title: What it's called
date: 2026-12-30
description: One line for the list, search and link previews
short: The whole post in three sentences, for the "I have 20 seconds" button
---

Text in Markdown.
```

The picture is drawn in code (`src/blog/Cover.jsx`). To use your own, add `cover: /blog/my-post.jpg`. Add `draft: true` to keep it off the site. A line with only `::network::` or `::generations::` puts that
interactive piece there; new ones go in `PLAY` in `src/blog/Blog.jsx`. The build makes a real HTML page per post, the RSS feed
and the sitemap entries.

## Theme, sound and video

- Dark is the default. The sun or moon button switches every edition and is remembered.
- Each click plays one of three MacBook key presses. The speaker button turns it off.
- The background video plays only while it is on screen, and never for visitors who ask for reduced motion.

Credits: the views of Earth are from "The Secrets behind Earth's Multi-colored Glow",
[NASA's Goddard Space Flight Center](https://images.nasa.gov/details/GSFC_20181022_ICON_m12902_Airglow). NASA does not endorse this site.
Key sound "Slow MacBook keyboard #2" by Joseph Sardin,
[BigSoundBank](https://bigsoundbank.com/slow-macbook-keyboard-2-s1727.html) (CC0).

## How it updates itself

`.github/workflows/refresh.yml` runs every day. It reads GitHub, npm and the live project sites, writes
`src/data/live.js`, runs the tests and the build, and commits only if something changed. Vercel deploys the commit.
New public repositories with a real description and newly merged pull requests appear without any editing.

Run it by hand with `npm run refresh`, or from the Actions tab.

## How it improves itself

`npm run learn` asks Stack Overflow which other names people use for each skill, refuses the bad ones (`src/agent/learn.js`),
and publishes only if the exam in `research/exam.json` does not get worse. The result is `src/data/learned.js`, and agents can
read the log with the `get_improvements` tool. `node research/experiment.mjs` repeats the numbers in the paper; its source is
`research/paper.html`. Data: Stack Overflow tag synonyms (CC BY-SA 4.0) and GitHub Explore topics (CC BY 4.0).

`npm run week` writes a post about the last seven days from public GitHub activity, at most once a week and only if something
happened. Both run in the daily workflow. To stop a weekly post from showing, delete its file or add `draft: true`.

## Festivals

New Year, Republic Day, Holi, Diwali and Christmas each have a look that starts after 20 seconds on the day. See one any time with
`/?festival=holi` (or `newyear`, `republic`, `diwali`, `christmas`). **Holi and Diwali need their date added every year** in
`src/lib/festival.js`.

## For agents

```bash
claude mcp add --transport http aaditya https://aadi-dev-aadisharma49s-projects.vercel.app/api/mcp
```

Tools: `get_profile`, `get_project`, `match_skills`. Files: `/llms.txt`, `/profile.json`, `/skills-matrix.json`, `/profile.bits.txt`.

## Develop

```bash
npm install
npm run dev      # site at http://localhost:5173 (with a local copy of /api/mcp)
npm test
npm run lint
npm run build
```

React, Vite, Three.js, Framer Motion and Lenis. MIT licence.
