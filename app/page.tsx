"use client";

import Link from "next/link";
import { Typewriter } from "@/components/Typewriter";
import { scenarios } from "@/data/scenarios";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12 sm:py-20 flex-1 flex flex-col gap-10">
      <header className="flex items-baseline justify-between gap-4">
        <span className="text-xs uppercase tracking-[0.25em] text-ink-faint">
          Hack or Be Hacked
        </span>
        <span className="text-xs uppercase tracking-[0.25em] text-ink-faint">
          Index
        </span>
      </header>

      <section className="flex flex-col gap-5">
        <h1 className="text-3xl sm:text-4xl font-medium text-ink leading-tight">
          Pick a side.
        </h1>
        <div className="text-base sm:text-lg leading-relaxed text-ink max-w-2xl">
          <Typewriter
            text={`Small security scenarios with a fictional target and a real technique. You play cards as thoughts — defend the system, or red-team it. The same body of knowledge, examined from two sides of one table.`}
            cps={95}
          />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xs uppercase tracking-[0.25em] text-ink-faint">
          Scenarios
        </h2>
        <ul className="flex flex-col gap-3">
          {scenarios.map((s, i) => (
            <li key={s.id}>
              <Link
                href={`/scenarios/${s.id}`}
                className="card-paper block p-5 rounded-sm no-underline text-ink"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-xs uppercase tracking-widest text-ink-faint">
                    {String(i + 1).padStart(2, "0")} · {s.field}
                  </span>
                  <span className="text-xs text-ink-faint" aria-hidden>
                    →
                  </span>
                </div>
                <div className="mt-2 text-lg font-medium text-ink">
                  {s.title}
                </div>
                <div className="mt-1 text-sm text-ink-faint">
                  target: {s.fictionalTarget}
                </div>
                <div className="mt-3 text-sm text-ink-soft leading-snug">
                  {s.edge}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <footer className="mt-auto pt-8 text-xs text-ink-faint">
        All targets fictional. All techniques real.
      </footer>
    </main>
  );
}
