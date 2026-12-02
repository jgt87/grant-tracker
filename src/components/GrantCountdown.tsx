import { useEffect, useState } from "react";
import { countdownIso, countdownText, countdownTo, grantStartMs, msToNextSecond } from "../lib/countdown";

/**
 * The time left until the grant starts, 00:01 local time on the grant date, updated each second
 * from the real clock (shared timer rules: no live region, paused while the page is hidden).
 * `onStart` runs once when the time has come, so the page can move to the vesting phase.
 */
export function GrantCountdown({ grantDate, onStart }: { grantDate: string; onStart: () => void }) {
  const target = grantStartMs(grantDate);
  const [now, setNow] = useState(() => Date.now());
  const left = countdownTo(target, now);

  useEffect(() => {
    if (!countdownTo(target, now)) {
      onStart();
      return;
    }
    let timer: number | undefined;
    const schedule = () => {
      window.clearTimeout(timer);
      if (document.visibilityState === "hidden") return;
      timer = window.setTimeout(() => setNow(Date.now()), msToNextSecond(target, Date.now()));
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") setNow(Date.now());
      else window.clearTimeout(timer);
    };
    schedule();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
    // Each new `now` schedules the next update.
  }, [now, target, onStart]);

  if (!left) return null;
  return <time dateTime={countdownIso(left)}>{countdownText(left)}</time>;
}
