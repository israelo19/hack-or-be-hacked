"use client";

import Link from "next/link";
import { use, useMemo, useState } from "react";
import { Typewriter } from "@/components/Typewriter";
import { MoveCard } from "@/components/MoveCard";
import { streamCard } from "@/components/streamCard";
import { getScenario, type Move, type Side } from "@/data/scenarios";

/** A card the visitor has finished reading — kept on the page as a transcript. */
type Played = { move: Move; text: string };

type Phase =
  | { kind: "brief" }
  | { kind: "side-choice" }
  | {
      kind: "playing";
      side: Side;
      /** Cards already read, in the order they were played. They stay visible. */
      transcript: Played[];
      /** The card currently in front of the visitor (streaming or settled). */
      active: Move | null;
      /** Null while the active card is still typing; the full text once it's done. */
      activeText: string | null;
    }
  | { kind: "reflection"; side: Side };

export default function ScenarioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const scenario = getScenario(id);

  const [phase, setPhase] = useState<Phase>({ kind: "brief" });
  const [briefDone, setBriefDone] = useState(false);

  // Stable stream identity for the active card so the typewriter doesn't
  // re-subscribe on unrelated re-renders.
  const activeStream = useMemo(() => {
    if (phase.kind !== "playing" || !phase.active) return null;
    return streamCard({
      scenarioId: id,
      side: phase.side,
      moveId: phase.active.id,
    });
    // We intentionally key on the active move's id.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    phase.kind === "playing" && phase.active ? phase.active.id : null,
    phase.kind === "playing" ? phase.side : null,
    id,
  ]);

  if (!scenario) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-20">
        <p>
          No scenario with that id is on file.{" "}
          <Link href="/">back to the index</Link>
        </p>
      </main>
    );
  }

  const moves = phase.kind === "playing"
    ? phase.side === "defend"
      ? scenario.defend
      : scenario.redteam
    : [];

  const allPlayed =
    phase.kind === "playing" && phase.transcript.length === moves.length;

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12 sm:py-20 flex-1 flex flex-col gap-10">
      <header className="flex items-baseline justify-between gap-4">
        <Link
          href="/"
          className="text-xs uppercase tracking-[0.25em] text-ink-faint no-underline"
        >
          ← back
        </Link>
        <span className="text-xs uppercase tracking-[0.25em] text-ink-faint">
          {scenario.field}
        </span>
      </header>

      <section className="flex flex-col gap-3">
        <h1 className="text-2xl sm:text-3xl font-medium text-ink leading-tight">
          {scenario.title}
        </h1>
        <div className="text-sm text-ink-faint">
          target: {scenario.fictionalTarget}
        </div>
      </section>

      {/* The brief — types out on arrival. */}
      <section className="text-base sm:text-lg leading-relaxed text-ink">
        <Typewriter
          text={scenario.brief}
          cps={80}
          showCursorWhenDone={!briefDone}
          onDone={() => {
            setBriefDone(true);
            // Move to side-choice once the brief finishes typing.
            setPhase((p) => (p.kind === "brief" ? { kind: "side-choice" } : p));
          }}
        />
      </section>

      {/* Side choice. */}
      {phase.kind === "side-choice" && (
        <section className="flex flex-col gap-4">
          <h2 className="text-xs uppercase tracking-[0.25em] text-ink-faint">
            Pick a side
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() =>
                setPhase({
                  kind: "playing",
                  side: "defend",
                  transcript: [],
                  active: null,
                  activeText: null,
                })
              }
              className="card-paper p-5 rounded-sm text-left"
            >
              <div className="text-xs uppercase tracking-widest text-ink-faint">
                Side A
              </div>
              <div className="mt-1 text-lg font-medium">Defend</div>
              <div className="mt-1 text-sm text-ink-soft">
                Think about what should be true about this system.
              </div>
            </button>
            <button
              type="button"
              onClick={() =>
                setPhase({
                  kind: "playing",
                  side: "redteam",
                  transcript: [],
                  active: null,
                  activeText: null,
                })
              }
              className="card-paper p-5 rounded-sm text-left"
            >
              <div className="text-xs uppercase tracking-widest text-ink-faint">
                Side B
              </div>
              <div className="mt-1 text-lg font-medium">Red-team</div>
              <div className="mt-1 text-sm text-ink-soft">
                Think about how this system fails — real technique, fictional
                target.
              </div>
            </button>
          </div>
        </section>
      )}

      {/* Playing phase — cards + active card body. */}
      {phase.kind === "playing" && (
        <section className="flex flex-col gap-6">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xs uppercase tracking-[0.25em] text-ink-faint">
              Side: {phase.side === "defend" ? "Defender" : "Red team"}
            </h2>
            <button
              type="button"
              className="text-xs uppercase tracking-widest text-ink-faint underline-offset-4 hover:underline"
              onClick={() =>
                setPhase({
                  kind: "playing",
                  side: phase.side === "defend" ? "redteam" : "defend",
                  transcript: [],
                  active: null,
                  activeText: null,
                })
              }
            >
              switch sides ↻
            </button>
          </div>

          {/* Cards on offer. While a card is open, the rest are locked until
              the visitor hits Next. */}
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {moves.map((m, i) => {
              const played = phase.transcript.some((t) => t.move.id === m.id);
              return (
                <li key={m.id}>
                  <MoveCard
                    move={m}
                    index={i}
                    played={played}
                    disabled={played || phase.active !== null}
                    onPlay={(move) =>
                      setPhase((p) =>
                        p.kind === "playing"
                          ? { ...p, active: move, activeText: null }
                          : p
                      )
                    }
                  />
                </li>
              );
            })}
          </ul>

          {/* Transcript — every card read so far stays on the page. */}
          {phase.transcript.map((t) => (
            <article
              key={t.move.id}
              className="border-l-2 border-paper-edge pl-5 py-1 text-base sm:text-lg leading-relaxed text-ink"
            >
              <div className="text-xs uppercase tracking-widest text-ink-faint mb-2">
                {t.move.label}
              </div>
              <div className="whitespace-pre-wrap">{t.text}</div>
            </article>
          ))}

          {/* Active card — streams from Claude, then settles in place. */}
          {phase.active && activeStream && (
            <article
              key={phase.active.id}
              className="border-l-2 border-paper-edge pl-5 py-1 text-base sm:text-lg leading-relaxed text-ink"
            >
              <div className="text-xs uppercase tracking-widest text-ink-faint mb-2">
                {phase.active.label}
              </div>
              {phase.activeText === null ? (
                <Typewriter
                  stream={activeStream}
                  cps={60}
                  showCursorWhenDone={false}
                  onDone={(fullText) =>
                    setPhase((p) =>
                      p.kind === "playing" && p.active
                        ? { ...p, activeText: fullText }
                        : p
                    )
                  }
                />
              ) : (
                <div className="whitespace-pre-wrap">{phase.activeText}</div>
              )}
            </article>
          )}

          {/* Next — settles the active card into the transcript and unlocks
              the remaining cards. Only appears once the card has finished. */}
          {phase.active && phase.activeText !== null && (
            <div>
              <button
                type="button"
                className="card-paper px-5 py-3 rounded-sm text-sm font-medium"
                onClick={() =>
                  setPhase((p) =>
                    p.kind === "playing" && p.active && p.activeText !== null
                      ? {
                          ...p,
                          transcript: [
                            ...p.transcript,
                            { move: p.active, text: p.activeText },
                          ],
                          active: null,
                          activeText: null,
                        }
                      : p
                  )
                }
              >
                Next →
              </button>
            </div>
          )}

          {/* When everything's played, offer the reflection. */}
          {allPlayed && !phase.active && (
            <button
              type="button"
              className="card-paper p-5 rounded-sm text-left"
              onClick={() =>
                setPhase({ kind: "reflection", side: phase.side })
              }
            >
              <div className="text-xs uppercase tracking-widest text-ink-faint">
                end of side
              </div>
              <div className="mt-1 text-lg font-medium">
                Read why I built this
              </div>
              <div className="mt-1 text-sm text-ink-soft">
                Author&apos;s note. Short.
              </div>
            </button>
          )}
        </section>
      )}

      {/* Reflection. */}
      {phase.kind === "reflection" && (
        <section className="flex flex-col gap-6">
          <h2 className="text-xs uppercase tracking-[0.25em] text-ink-faint">
            Why I built this
          </h2>
          <div className="text-base sm:text-lg leading-relaxed text-ink">
            <Typewriter text={scenario.whyIBuiltThis} cps={75} />
          </div>
          <div className="flex gap-4 pt-4">
            <button
              type="button"
              className="card-paper p-4 rounded-sm"
              onClick={() =>
                setPhase({
                  kind: "playing",
                  side: phase.side === "defend" ? "redteam" : "defend",
                  transcript: [],
                  active: null,
                  activeText: null,
                })
              }
            >
              <div className="text-sm font-medium">
                Replay the other side →
              </div>
            </button>
            <Link
              href="/"
              className="card-paper p-4 rounded-sm no-underline text-ink"
            >
              <div className="text-sm font-medium">Back to scenarios</div>
            </Link>
          </div>
        </section>
      )}
    </main>
  );
}
