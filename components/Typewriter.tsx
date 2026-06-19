"use client";

import { useEffect, useRef, useState } from "react";
import { BlockCursor } from "./BlockCursor";

type StaticProps = {
  text: string;
  cps?: number;
  /** Fires once typing finishes; receives the fully-typed text. */
  onDone?: (fullText: string) => void;
  showCursorWhenDone?: boolean;
};

type StreamProps = {
  /**
   * Async iterator of text chunks. Each chunk is added to the queue and
   * the queue drains at a fixed character-per-second rate, so streaming
   * still feels like typing even when chunks arrive in bursts.
   */
  stream: AsyncIterable<string>;
  cps?: number;
  /** Fires once typing finishes; receives the fully-typed text. */
  onDone?: (fullText: string) => void;
  showCursorWhenDone?: boolean;
};

type Props = StaticProps | StreamProps;

/**
 * Types text onto the page one character at a time. Works with either a
 * static string or an async stream. The cursor blinks at the tail until
 * (optionally) hidden when typing finishes.
 */
export function Typewriter(props: Props) {
  const cps = props.cps ?? 55;
  const onDone = props.onDone;
  const showCursorWhenDone = props.showCursorWhenDone ?? true;

  const [shown, setShown] = useState("");
  const [phase, setPhase] = useState<"typing" | "done">("typing");
  const queueRef = useRef<string>("");
  // Everything the source has produced — independent of how much has drained,
  // so onDone can hand back the complete text.
  const fullTextRef = useRef<string>("");
  const sourceDoneRef = useRef(false);
  const doneFiredRef = useRef(false);

  // Pull from the source — either static text dumped in immediately, or a
  // stream we drain chunk by chunk.
  useEffect(() => {
    queueRef.current = "";
    fullTextRef.current = "";
    sourceDoneRef.current = false;
    doneFiredRef.current = false;
    setShown("");
    setPhase("typing");

    if ("text" in props) {
      queueRef.current = props.text;
      fullTextRef.current = props.text;
      sourceDoneRef.current = true;
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        for await (const chunk of props.stream) {
          if (cancelled) return;
          queueRef.current += chunk;
          fullTextRef.current += chunk;
        }
      } catch {
        // Treat stream failure as "done" so the typewriter doesn't hang on
        // an invisible spinner. The visible text is whatever we got.
      } finally {
        if (!cancelled) sourceDoneRef.current = true;
      }
    })();
    return () => {
      cancelled = true;
    };
    // We intentionally re-run when the source identity changes. For static
    // text this is the string itself; for streams it's the iterable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, ["text" in props ? props.text : props.stream]);

  // Drain the queue at a fixed rate.
  useEffect(() => {
    const intervalMs = Math.max(8, Math.floor(1000 / cps));
    const id = setInterval(() => {
      const q = queueRef.current;
      if (q.length === 0) {
        if (sourceDoneRef.current && !doneFiredRef.current) {
          doneFiredRef.current = true;
          setPhase("done");
          onDone?.(fullTextRef.current);
        }
        return;
      }
      // Drain in small bursts so very long buffered text still finishes in
      // reasonable time without feeling like a wall-of-text dump.
      const charsToTake = q.length > 200 ? 3 : 1;
      const piece = q.slice(0, charsToTake);
      queueRef.current = q.slice(charsToTake);
      setShown((s) => s + piece);
    }, intervalMs);
    return () => clearInterval(id);
  }, [cps, onDone]);

  return (
    <span className="whitespace-pre-wrap">
      {shown}
      {(phase === "typing" || showCursorWhenDone) && <BlockCursor />}
    </span>
  );
}
