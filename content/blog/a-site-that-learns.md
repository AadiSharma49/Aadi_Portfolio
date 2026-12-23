---
title: I made my portfolio teach itself, and its first lesson made it worse
date: 2026-12-23
description: How things improve in real life, how AI agents copy that, and a small experiment on my own site. With the paper.
short: My site now learns other names for my skills from Stack Overflow. The first time, it knew more names but also made more false claims about me, so its own exam blocked it. With stricter rules it went from 5 to 7 right answers out of 34. Guessing got 29, but told 44 lies about me.
---

Say a recruiter's AI asks my site "does Aaditya know pgsql?". Until now the answer was "not listed". I know PostgreSQL. The site just didn't know that people call it pgsql.

I could type that name in. But then I'd be typing names forever. So I looked at how things get better in real life, and tried to give my site the same thing.

::learner::

Type "CircuitPython" and look at the middle one. It isn't in my skills. A matcher that guesses says I know Python, because the word is in there. It gets the best marks for knowing names, and it lies about me 44 times.

## How things improve in real life

**Cycling.** British Cycling became famous for adding up small gains. Dave Brailsford, who ran it, [has said the idea came partly from kaizen](https://qz.com/763325/britains-world-beating-cycling-team-owes-its-success-to-a-world-war-two-management-technique-that-helped-rebuild-japan), the Japanese habit of small steady improvements. The team also had a lot more money by then, so nobody can prove the small gains did it alone.

**Microsoft.** They test ideas on real users before keeping them. [Only about a third of the ideas](https://ai.stanford.edu/~ronnyk/ExPThinkWeek2009Public.pdf) improved what they were meant to improve. These were ideas that smart people believed in.

What I took from both: most changes don't help, so you need something that tells you which ones did.

## How AI agents do it

- [Reflexion](https://arxiv.org/abs/2303.11366) lets an agent run tests, write down what went wrong and try again.
- The [Darwin Gödel Machine](https://arxiv.org/abs/2505.22954) rewrites its own code and keeps the versions that score better. It went from 20% to 50% on a set of real coding problems.
- [This paper](https://arxiv.org/abs/2310.01798) shows the other side. When models only checked their own answers, with nothing from outside, they got worse.

So the check has to come from outside.

## What my site does now

1. Every day it asks Stack Overflow which other names people use for my skills.
2. It refuses names that are hardly used, that belong to something else, or that are only a part of the skill.
3. It takes an exam made from a different source, GitHub's topic list. If it gets worse, nothing is published.

## The first lesson failed

On the first run it knew more names, but its false claims went from 2 to 9. For example it learned that ChatGPT means OpenAI. They're related, but knowing one isn't knowing the other. The exam stopped it, and I had to write better rules.

Then I tested it on half of the exam that I had kept away from the rules:

| | Names it knew | False claims |
|---|---|---|
| Names I typed | 5 of 34 | 0 |
| Guessing | 29 of 34 | 44 |
| Learned, checked | 7 of 34 | 1 |

It's a small step, two more names. It still misses easy ones like "python3". But the loop runs without me, and it can't publish something that scores worse on its daily exam.

## Read the paper

[A Portfolio That Learns, and an Exam That Can Say No](/research/a-portfolio-that-learns.html). It's my own report. Nobody has peer reviewed it. The code and data are [on GitHub](https://github.com/AadiSharma49/Aadi_Portfolio/tree/main/research), so you can run it and tell me if I got something wrong.

Your agent can ask too. The tool is called `get_improvements`.
