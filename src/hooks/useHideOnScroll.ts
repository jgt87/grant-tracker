import { useEffect, useState, type RefObject } from "react";
import { nextHeaderHidden } from "../lib/headerScroll";

/** Phones only: from 640 px wide the header stays and only main scrolls (base.css, "Page frame"). */
const PHONE = "(max-width: 639.98px)";

/**
 * True while the header should be out of view: on a phone, after a scroll down past it, until a
 * scroll up (lib/headerScroll.ts). The window scrolls on a phone, so the hook reads its scroll
 * position, at most once per frame.
 */
export function useHideOnScroll(header: RefObject<HTMLElement | null>): boolean {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const phone = window.matchMedia(PHONE);
    let lastY = window.scrollY;
    let frame = 0;
    const read = () => {
      frame = 0;
      const y = window.scrollY;
      // Copied: React may run the updater later, after lastY has moved on to y.
      const from = lastY;
      const height = header.current?.offsetHeight ?? 0;
      const onPhone = phone.matches;
      setHidden((was) => (onPhone ? nextHeaderHidden(was, from, y, height) : false));
      lastY = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    const onWidth = () => {
      if (!phone.matches) setHidden(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    phone.addEventListener("change", onWidth);
    return () => {
      window.removeEventListener("scroll", onScroll);
      phone.removeEventListener("change", onWidth);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [header]);

  return hidden;
}
