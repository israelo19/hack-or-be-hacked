# Open Questions

## Q1: Will Claude reliably produce real-technique-against-fictional-target output with our prompt framing?

**Status:** open
**Why it matters:** The entire red-team path depends on Claude producing real exploit code (against the scenario's invented target) without refusing or watering the output down to uselessness. If the model balks at our framing, we need to either reframe, narrow the scenarios, or treat refusals as part of the UX (which is the current design intent). The architecture and prompt design will look different depending on what the model actually does.
**Strategy:** prototyping
**Findings:** Not yet investigated. Plan: poke at the Anthropic API with 3–5 representative scenarios using the intended system-prompt framing ("educational, fictional target, CTF-style, scenario-scoped") and observe refusal/hedge/quality rates. ~30 minutes of work.
