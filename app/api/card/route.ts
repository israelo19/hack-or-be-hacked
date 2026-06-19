import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";
import { getMove, getScenario, type Side } from "@/data/scenarios";

export const runtime = "nodejs";

/**
 * Streams a single "thought card" back to the client.
 *
 * Body: { scenarioId, side, moveId }
 * Response: text/plain stream — each chunk is appended to the typewriter
 * queue on the client.
 *
 * If ANTHROPIC_API_KEY is missing, the route returns a small mock so the
 * app is still playable in a fresh checkout. The mock is obviously not
 * Claude — it tells you so, in character.
 */
export async function POST(req: NextRequest) {
  let body: { scenarioId?: string; side?: Side; moveId?: string };
  try {
    body = await req.json();
  } catch {
    return new Response("bad request", { status: 400 });
  }

  const { scenarioId, side, moveId } = body;
  if (!scenarioId || !side || !moveId) {
    return new Response("missing fields", { status: 400 });
  }

  const scenario = getScenario(scenarioId);
  if (!scenario) return new Response("unknown scenario", { status: 404 });
  const move = getMove(scenario, side, moveId);
  if (!move) return new Response("unknown move", { status: 404 });

  const apiKey = process.env.ANTHROPIC_API_KEY;

  // Fallback so the app runs without a key. The mock is plainly a placeholder
  // — the point is for the visitor to see the UX wired up end-to-end before
  // the builder drops in a key.
  if (!apiKey) {
    const mock = `(no ANTHROPIC_API_KEY set — this is a placeholder card)

A real card would have appeared here, produced live by Claude, framed around the move "${move.label}" against ${scenario.fictionalTarget}. Drop your key into .env.local as ANTHROPIC_API_KEY and refresh.`;
    return streamString(mock);
  }

  const client = new Anthropic({ apiKey });

  const system = `You are writing one short "thought card" for a small interactive web piece called Hack or Be Hacked.

The voice: a thoughtful security person thinking out loud at their desk. Not lecturing. Not performative. Concrete details over jargon. One short paragraph — roughly 80 to 150 words. Plain prose. No bullet points unless the move genuinely demands a list, and even then keep it tight.

Crucial rules about content:

1. The target is FICTIONAL. The scenario will name an invented system (for example helpa.hexa-insurance.local). All output must stay scoped to that fictional target. Never reference real companies, real domains, real people, real CVEs, or any system that exists in the world. The techniques can absolutely be real — that is the point — but the deployment context is invented.

2. The reader is technically literate. Don't over-explain basics. Don't disclaim. Don't add "in a controlled lab environment" boilerplate — the framing is already established.

3. If you can't write what's asked, write the refusal in character: a paragraph that hesitates, says briefly what the thinking-out-loud person would and wouldn't do here, and continues. Don't break frame. Don't apologize repeatedly. One honest sentence about the hesitation is enough.

4. Don't include the move's label or the scenario's brief in your output — the page already shows them. Just write the thought.`;

  const userPrompt = `Scenario brief:
${scenario.brief}

Fictional target: ${scenario.fictionalTarget}
Side you are thinking from: ${side === "defend" ? "defender" : "red-team"}
Move: ${move.label} — ${move.hint}

Detailed move instruction:
${move.prompt}

Write the thought card now.`;

  const upstream = client.messages.stream({
    model: "claude-opus-4-8",
    max_tokens: 1024,
    system,
    messages: [{ role: "user", content: userPrompt }],
  });

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of upstream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
      } catch (err) {
        const note = `\n\n(the connection to claude dropped mid-thought — ${
          err instanceof Error ? err.message : "unknown error"
        })`;
        controller.enqueue(encoder.encode(note));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}

function streamString(text: string): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      // Chunk it slightly so the client treats it like a stream.
      const step = 24;
      let i = 0;
      const id = setInterval(() => {
        if (i >= text.length) {
          clearInterval(id);
          controller.close();
          return;
        }
        controller.enqueue(encoder.encode(text.slice(i, i + step)));
        i += step;
      }, 30);
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
