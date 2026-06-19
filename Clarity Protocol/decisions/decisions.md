# Decisions

## D1: Red-team output is real technique against fictional targets

**Status:** decided
**Date:** 2026-06-18

**Context:** The red-team path needs to produce code that demonstrates real security knowledge (developer pride, credibility with technically-literate viewers) without enabling real-world harm or violating the Anthropic AUP.

**Considered alternatives:**
1. Real code against real targets — rejected: AUP violation, ethical/legal exposure, embarrasses the builder.
2. Fictional code (pseudocode, fake function names) against fictional targets — rejected: loses the developer-pride signal, reads as theatre, indistinguishable from "I wrapped GPT in a webpage."
3. **Real code against fictional targets** — chosen. Aligns with the entire CTF / OWASP-lab / HackTheBox tradition. The technique is real (a real SQLi string, a real XSS payload), but the target is the scenario's invented system (`vulnshop.local` etc.). Reader sees real security knowledge; nothing enables harm in the world.

**Decision:** Option 3. All red-team output is real technique against the scenario's fictional target. None of it is novel. None of it targets real systems. All of it could be found in any security textbook — and that is part of the point.

## D2: Claude (Anthropic) as the LLM provider

**Status:** decided
**Date:** 2026-06-18

**Context:** The project needs an LLM API for generating card content. Provider choice affects refusal behavior, pricing, AUP framing, and how prompt framing has to be tuned.

**Decision:** Claude, via Anthropic's API. Aligned with the builder's stated preference. Streaming support is good (important for the typewriter UX). The AUP is reasonable for educational-security framing within the constraints we've already chosen (real technique / fictional target).

**Trigger to reconsider:** if the discovery prototype (Q1 in open-questions) shows that Claude's refusal behavior, even with careful framing, makes the red-team path infeasible — at which point we revisit prompts before provider.

## D3: Aesthetic — typewriter on an old-school word-processor

**Status:** decided
**Date:** 2026-06-18

**Context:** The artifact needs a tonal register. Game-shaped felt wrong; essay-shaped felt wrong. The user landed on a typewriter / old-Word-document aesthetic with a blinking rectangular block cursor and text that types itself out.

**Decision:** Dark or paper-toned background, monospace font, blinking block cursor, typewriter text reveal. Each move is presented as a "card" that plays as if it were a thought belonging to someone reasoning about AI safety. The medium evokes the essay / journal entry — the natural form thinking-out-loud takes when written down.

**Why this matters:** the aesthetic is load-bearing, not decorative. It's what makes the cards-as-thoughts framing legible.
