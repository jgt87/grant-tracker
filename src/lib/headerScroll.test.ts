import { describe, expect, it } from "vitest";
import { SCROLL_SLOP, nextHeaderHidden } from "./headerScroll";

const H = 90;

describe("nextHeaderHidden", () => {
  it("hides on a scroll down past the header", () => {
    expect(nextHeaderHidden(false, 200, 200 + SCROLL_SLOP, H)).toBe(true);
  });

  it("comes back on a scroll up", () => {
    expect(nextHeaderHidden(true, 600, 600 - SCROLL_SLOP, H)).toBe(false);
  });

  it("stays while the page is within the header's height", () => {
    expect(nextHeaderHidden(false, 0, H, H)).toBe(false);
    expect(nextHeaderHidden(true, 400, H, H)).toBe(false);
  });

  it("keeps its state on a movement under the slop", () => {
    expect(nextHeaderHidden(true, 500, 500 - SCROLL_SLOP + 1, H)).toBe(true);
    expect(nextHeaderHidden(false, 500, 500 + SCROLL_SLOP - 1, H)).toBe(false);
  });

  it("hides after a jump down past the header", () => {
    // A jump from the top (a link to a section) is a scroll down, so the header goes out of the way.
    expect(nextHeaderHidden(false, 0, 800, H)).toBe(true);
  });
});
