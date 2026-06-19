# Requirements

Any solution must:

## Functional Requirements

1. Present discrete security/technology **scenarios**, each a self-contained situation with an invented target system.
2. For each scenario, offer a binary choice between a **defend** path and a **red-team** path.
3. Within a chosen path, surface a set of **predefined moves** ("cards"). The user picks moves; cards play out as if they are a strand of thought.
4. Generate the content of each card via the **Claude API** — real technique against the scenario's fictional target, never against real-world systems.
5. Render scenarios and card content with a **typewriter effect**: text types itself out, paced to feel like someone thinking on the page.
6. Handle **LLM refusals** as part of the experience, not as errors — when Claude declines or hedges, that becomes visible thinking, not a broken state.
7. At the end of each scenario, surface a **"why I built this"** moment — author's note that frames what the user just experienced in AI-safety/ethics terms.

## Non-Functional Requirements

### Aesthetic (load-bearing for this project)
- Old-school Word/typewriter feel: dark or paper-toned background, monospaced font, **blinking rectangular block cursor** (not a line cursor).
- Typing animation paced to be readable, not gimmicky.
- Card-based interaction: each choice presented as a card the user picks up, plays, and adds to the "page."

### Performance
- Streaming generation preferred over wait-then-dump, so the typewriter effect feels native to the LLM, not bolted on.
- No hard latency target — this is a demo-quality piece, not a real-time tool.

### Security
- Anthropic API key **never** exposed to the client. All Claude calls route through a server-side proxy.
- No real-world targets, no novel exploits, no working malware payloads. All offensive code targets the scenario's fictional system.
- Adversarial-user-resistant: someone trying to extract real exploit code via the UI should leave with nothing they couldn't already find in a security textbook.

### Compliance
- Stay within Anthropic's Acceptable Use Policy. Prompt framing should respect the AUP, not try to skirt it.

## Constraints

- **LLM provider:** Claude (Anthropic), via API.
- **Platform:** web app.
- **Quality bar:** demo-quality. Must run, must be defensible in conversation, doesn't need to scale, doesn't need uptime SLAs.
- **Audience baseline:** intern / early-career SWE who already knows what SQL injection is. Don't over-explain basics.
