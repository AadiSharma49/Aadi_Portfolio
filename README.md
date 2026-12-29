# Aaditya Sharma, portfolio

One page for two readers, built from one data file.

| View | Where | For |
| --- | --- | --- |
| Human | `/` | People. Thin lines, a dock of my apps, real screenshots |
| Agent | `/?view=agent` | AI agents. The same facts as JSON, a 0/1 matrix, plain text and an MCP server you can try |

The switch in the top bar changes the view and keeps your place on the page.

Edit `src/data/profile.js`. Both views, `llms.txt`, `profile.json` and the MCP server read from it.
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

## Theme and sound

- Light is the default. The sun or moon button switches it, and the choice is remembered.
- Each click plays one of three MacBook key presses. The speaker button turns it off.

Key sound "Slow MacBook keyboard #2" by Joseph Sardin,
[BigSoundBank](https://bigsoundbank.com/slow-macbook-keyboard-2-s1727.html) (CC0).

## How it updates itself

`.github/workflows/refresh.yml` runs every hour. It reads GitHub, npm and the live project sites, writes
`src/data/live.js`, runs the tests and the build, and commits only if something changed. Vercel deploys the commit.
New public repositories with a real description and newly merged pull requests appear without any editing.
Merged pull requests are also looked up on GitHub when someone opens the page (`src/lib/fresh.js`), so a new one shows right away.

**To add a new project, star my own repo on GitHub.** `scripts/starred.mjs` turns it into a project: text from the description and README,
the stack from its code, and new screenshots of the site. The repo needs a website link, and only stars since 23 December 2026 count.
Removing the star removes the project. To write better text, add it to `mine` in `src/data/profile.js`, and that version is used instead.
Locally: `npm run starred` (set `BROWSER_CHANNEL=msedge` if Chrome isn't installed).

Run it by hand with `npm run refresh`, or from the Actions tab.

## How it improves itself

`npm run learn` asks Stack Overflow which other names people use for each skill, refuses the bad ones (`src/agent/learn.js`),
and publishes only if the exam in `research/exam.json` does not get worse. The result is `src/data/learned.js`, and agents can
read the log with the `get_improvements` tool. `node research/experiment.mjs` repeats the numbers in the paper; its source is
`research/paper.html`. Data: Stack Overflow tag synonyms (CC BY-SA 4.0) and GitHub Explore topics (CC BY 4.0).

`npm run week` writes a post about the last seven days from public GitHub activity, at most once a week and only if something
happened. Both run in the daily workflow. To stop a weekly post from showing, delete its file or add `draft: true`.

## Contact form

The form posts to `api/contact.js`, which sends the message from my Gmail to my Gmail with Nodemailer. No form service sits in between.
It needs one secret, `GMAIL_APP_PASSWORD`: a Google app password (Google Account, Security, 2-Step Verification, App passwords).
Set it in Vercel under Settings, Environment Variables, then redeploy. To try it on this machine, put it in `.env.local`, which git ignores.
Changing the Google password cancels app passwords, so make a new one after that. If sending fails, the page shows my email address.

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

React, Vite and Framer Motion. MIT licence.
