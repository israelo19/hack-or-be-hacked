/**
 * A square, binary-blink cursor. Stays at the tail of whatever just typed.
 * Built as a real DOM element so screen readers don't see it.
 */
export function BlockCursor() {
  return <span aria-hidden className="block-cursor" />;
}
