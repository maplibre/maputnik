import { describe, expect, it } from "vitest";
import { calculateVisibleToolbarCount } from "./toolbarLayout";

describe("calculateVisibleToolbarCount", () => {
  const widths = [80, 80, 120, 120, 120]; // total = 520

  it("shows all items when every item fits without a menu button", () => {
    expect(calculateVisibleToolbarCount(widths, 520, 44)).toBe(5);
    expect(calculateVisibleToolbarCount(widths, 800, 44)).toBe(5);
  });

  it("reserves space for the menu button once items overflow", () => {
    // 519 < 520 -> overflows, budget becomes 519 - 44 = 475 -> fits first 4 items (400)
    expect(calculateVisibleToolbarCount(widths, 519, 44)).toBe(4);
  });

  it("moves more items out of the menu as available width grows", () => {
    expect(calculateVisibleToolbarCount(widths, 100, 44)).toBe(0);
    expect(calculateVisibleToolbarCount(widths, 124, 44)).toBe(1);
    expect(calculateVisibleToolbarCount(widths, 204, 44)).toBe(2);
    expect(calculateVisibleToolbarCount(widths, 324, 44)).toBe(3);
    expect(calculateVisibleToolbarCount(widths, 444, 44)).toBe(4);
    expect(calculateVisibleToolbarCount(widths, 520, 44)).toBe(5);
  });

  it("keeps all items visible when layout metrics are unavailable", () => {
    expect(calculateVisibleToolbarCount([0, 0, 0], 500, 44)).toBe(3);
    expect(calculateVisibleToolbarCount(widths, 0, 44)).toBe(5);
    expect(calculateVisibleToolbarCount([], 500, 44)).toBe(0);
  });
});
