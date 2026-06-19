"use client";

import type { Move } from "@/data/scenarios";

type Props = {
  move: Move;
  index: number;
  disabled?: boolean;
  played?: boolean;
  onPlay: (move: Move) => void;
};

/**
 * A single move card. Looks like an index card pulled from a drawer.
 * Tab order matches index for keyboard play.
 */
export function MoveCard({ move, index, disabled, played, onPlay }: Props) {
  return (
    <button
      type="button"
      onClick={() => onPlay(move)}
      disabled={disabled}
      className="card-paper text-left p-4 rounded-sm flex flex-col gap-2 min-h-[6.5rem] w-full"
      aria-label={`Play move: ${move.label}`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-xs uppercase tracking-widest text-ink-faint">
          card {String(index + 1).padStart(2, "0")}
          {played ? " · played" : ""}
        </span>
      </div>
      <div className="text-base font-medium text-ink leading-snug">
        {move.label}
      </div>
      <div className="text-sm text-ink-soft leading-snug">{move.hint}</div>
    </button>
  );
}
