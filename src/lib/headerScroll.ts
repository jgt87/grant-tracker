/**
 * When the phone header hides (operator, 2026-12-04): it goes on a scroll down once the page is past
 * the header, and comes back on a scroll up or near the top. A movement under SCROLL_SLOP keeps the
 * state, so a finger's small jitter does not make the header flicker.
 */
export const SCROLL_SLOP = 6;

/** The header's next state after the page scrolled from `lastY` to `y`; `height` is the header's height. */
export function nextHeaderHidden(hidden: boolean, lastY: number, y: number, height: number): boolean {
  if (y <= height) return false;
  const moved = y - lastY;
  if (moved >= SCROLL_SLOP) return true;
  if (moved <= -SCROLL_SLOP) return false;
  return hidden;
}
