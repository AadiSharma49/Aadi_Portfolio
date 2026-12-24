---
title: I rebuilt my portfolio three times. You can drag through all of them
date: 2026-12-23
description: Same name, same repo, three completely different sites. What changed each time, and what I kept.
short: My first portfolio (January 2025) had posters where the screenshots should be. The second (May 2026) looked clean, but it only changed when I edited it. The third (December 2026) updates itself, and AI agents can read it. It started out in space, and now it's ink on white.
---

I've had three portfolios in two years. They all live in the same Git repo, so I went back, opened the old ones and drew them again here in code. Drag across the picture.

::generations::

## Gen 1: "Hello there!"

The first commit is from 8 January 2025. React, Three.js, a navy and purple gradient, and this line under my name:

> I am a passionate Software Developer and creating beautiful and functional Web Applications.

The skills box started with HTML and CSS. The projects were things like a system monitor, a quotes site and a clipboard tool. Every one of them had a poster instead of a screenshot, so you couldn't tell what any of those apps really looked like.

## Gen 2: clean and quiet

In May 2026 I moved it to Next.js and threw the colours out. Black background, Inter, a wireframe globe turning behind my name, and simple cards that say what each project does.

I still like how it looks. But it was only a page. If I shipped something new, the site had no idea until I opened the code and typed it in.

## Gen 3: it keeps itself up to date

This is the one you're on now, though it looks different from the picture. It started with a space look: Earth from orbit and a planet for every project. Then I took all of that out, because the background got more attention than the work.

- **All my facts are in one file.** The page for people and the page for AI agents both read from it, so they can't disagree.
- **A job runs every hour.** It checks my GitHub, npm and whether my projects are online, and saves whatever changed.
- **AI agents can ask it questions.** It has its own MCP server. [I wrote about that here](/blog/ask-my-site).

I built this one with Claude Code. I said what I wanted, looked at the result, and sent it back when it wasn't right.

## What broke on the way

**My laptop was behind.** The copy on my computer was four commits older than the one on GitHub, and those four commits were the whole Next.js site. The new version went on a branch on top of GitHub's copy, so none of that history got lost.

**Planets were heavy.** In the space version, scrolling through the projects dropped to about 40 frames a second. All five planets were being drawn even when you could only see one. Hiding the ones off screen brought it to about 73 on my laptop. Now there are no planets at all.

## What I kept

From Gen 2 I kept the quiet part: plain pages and simple words. The switch at the top is new. Human is the page for you, and [Agent](/?view=agent) is the same facts for an AI.
