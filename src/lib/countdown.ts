import { formatCount } from "./format";

/**
 * The moment a grant starts: 00:01 local time on its grant date (operator, 2026-12-02). A point in
 * time for the countdown only; the model keeps its dates as ISO day strings.
 */
export function grantStartMs(grantDate: string): number {
  const [y, m, d] = grantDate.split("-").map(Number);
  return new Date(y, m - 1, d, 0, 1).getTime();
}

export interface Countdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/** The time left until `targetMs`, in whole seconds rounded up; null once it has come. */
export function countdownTo(targetMs: number, nowMs: number): Countdown | null {
  const left = Math.ceil((targetMs - nowMs) / 1000);
  if (!(left > 0)) return null;
  return {
    days: Math.floor(left / 86400),
    hours: Math.floor(left / 3600) % 24,
    minutes: Math.floor(left / 60) % 60,
    seconds: left % 60,
  };
}

/** The countdown as an ISO 8601 duration for `<time datetime>`: "P29DT23H59M12S". */
export function countdownIso(c: Countdown): string {
  return `P${c.days}DT${c.hours}H${c.minutes}M${c.seconds}S`;
}

/** Milliseconds until the shown second changes, so the next update comes when the text changes. */
export function msToNextSecond(targetMs: number, nowMs: number): number {
  const rest = (targetMs - nowMs) % 1000;
  return rest > 0 ? rest : 1000;
}

const two = (n: number) => String(n).padStart(2, "0");

/** "in 29 days 23:59:12"; the day count is left out on the last day: "in 23:59:12". */
export function countdownText(c: Countdown): string {
  const clock = `${two(c.hours)}:${two(c.minutes)}:${two(c.seconds)}`;
  return c.days > 0 ? `in ${formatCount(c.days, "day")} ${clock}` : `in ${clock}`;
}
