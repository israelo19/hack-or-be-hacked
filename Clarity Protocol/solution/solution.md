# Solution

A single-page web app, built with **Next.js + TypeScript + Tailwind**, that presents security scenarios with a typewriter-on-an-old-PC aesthetic. Each scenario is a small dataset (title, setup, fictional target). The user picks **defend** or **red-team**, then plays through a sequence of **cards** — predefined moves whose content is generated live by Claude via a server-side API route. Cards type themselves onto the page like thoughts; the page accumulates as a kind of journal entry. At the end, a "why I built this" note frames what just happened in AI-safety terms.

## The shape

```text
[ landing ]
   ↓ (click a scenario)
[ scenario brief — types itself out ]
   ↓
[ defend / red-team choice ]
   ↓
[ card 1 — types itself out, real content from Claude ]
   ↓ (pick next card)
[ card 2 — types itself out ]
   ↓
...
   ↓
[ "why I built this" reflection — types itself out ]
   ↓
[ back to landing OR pick the other side and replay ]
```

## Key design moves

- **Cards are the thoughts of someone reasoning about AI safety.** The framing is front-and-center: each card is a small thought, the page is the mind in motion. This is the move that makes the AI-safety angle inhabit the UX instead of living only in the README.

- **Real technique against fictional targets.** All red-team output references the scenario's invented system (e.g. `vulnshop.local`, `intra-corp.lan`). No real CVEs, no real hosts, no novel exploits. (See decision D1.)

- **Refusals are part of the experience, not errors.** If Claude declines or hedges, we render the refusal in-character — a thought that hesitates, marks itself with a small visual cue, and continues. This turns a failure mode into substance and is one of the things the portfolio piece can specifically point at.

- **Streaming, not batch.** Claude responses stream into the typewriter, so the typing animation is literally the model thinking on the page. Cheaper to fake than to wire properly, but wiring it properly is more honest and looks better.

- **Server-side API route.** The Anthropic API key never reaches the browser. All Claude calls go through `/api/...` routes in Next.js.

## Stack

- **Framework:** Next.js (App Router), TypeScript
- **Styling:** Tailwind CSS, custom CSS for the cursor blink and typing animation
- **Font:** a monospace web font — IBM Plex Mono or JetBrains Mono
- **LLM:** Claude via the official `@anthropic-ai/sdk`, streaming
- **Deploy:** Vercel (most plausible target for a portfolio piece)

## What ships in the first cut

- One hand-written scenario, fully playable through both sides
- Typewriter component with the block cursor
- Card component
- Claude streaming integration behind a server route
- A "why I built this" reflection on the one scenario
- Deployable to Vercel with an `ANTHROPIC_API_KEY` env var

Additional scenarios come after the first is good. The first scenario is also the empirical test for the open question Q1 — if Claude doesn't produce what we expect on scenario one, the architecture is still right but the prompts need work.

## Out of the first cut

- Scoring / progress / "you won" states (this isn't a game)
- Multi-step branching within a path (start linear, branch only if the first cut feels too thin)
- User accounts, persistence, sharing
- A scenario authoring UI (scenarios are TypeScript files for now)
