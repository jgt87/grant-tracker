import { useEffect, useState, type CSSProperties, type RefObject } from "react";

/**
 * design: the kit draws its hover dot inside its own SVG, and the gain and loss bands (GrantBands, D-015)
 * lie over that SVG, so they covered the dot (operator, 2026-12-07). This copy follows the kit's dot
 * (position, size, colours) and sits above the bands; terminal.css hides the kit's own dot.
 */
export function HoverDot({ host }: { host: RefObject<HTMLDivElement | null> }) {
  const [style, setStyle] = useState<CSSProperties | null>(null);
  useEffect(() => {
    const box = host.current;
    if (!box) return;
    const follow = () => {
      const dot = box.querySelector<SVGCircleElement>(".kit-chart__svg .kit-chart__dot");
      if (!dot || dot.getAttribute("visibility") !== "visible") return setStyle(null);
      const at = dot.getBoundingClientRect(), origin = box.getBoundingClientRect();
      const look = getComputedStyle(dot);
      const edge = parseFloat(look.strokeWidth) || 0;
      // The kit's stroke is centred on the circle's edge: half of it lies outside the fill.
      const size = at.width + edge;
      setStyle({
        left: at.left - origin.left + at.width / 2 - size / 2,
        top: at.top - origin.top + at.height / 2 - size / 2,
        width: size,
        height: size,
        background: look.fill,
        borderWidth: edge,
        borderColor: look.stroke,
      });
    };
    // The kit moves the dot by its attributes and makes new elements on each redraw.
    const watch = new MutationObserver(follow);
    watch.observe(box, { subtree: true, childList: true, attributes: true, attributeFilter: ["cx", "cy", "visibility"] });
    return () => watch.disconnect();
  }, [host]);
  return style ? <span className="grant-chart__dot" style={style} aria-hidden="true" /> : null;
}
