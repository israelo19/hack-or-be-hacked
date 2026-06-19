/**
 * Tiny client-side helper: POST to /api/card and yield text chunks as they
 * arrive. The Typewriter component consumes the result.
 */
export async function* streamCard(args: {
  scenarioId: string;
  side: "defend" | "redteam";
  moveId: string;
  signal?: AbortSignal;
}): AsyncGenerator<string> {
  const res = await fetch("/api/card", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      scenarioId: args.scenarioId,
      side: args.side,
      moveId: args.moveId,
    }),
    signal: args.signal,
  });

  if (!res.ok || !res.body) {
    yield `\n\n(the card couldn't be fetched — status ${res.status})`;
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) return;
    if (value) yield decoder.decode(value, { stream: true });
  }
}
