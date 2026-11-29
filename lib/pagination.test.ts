import { describe, expect, it } from "vitest";

import { pageCountFor, parsePage } from "@/lib/pagination";

describe("parsePage", () => {
  it("reads a positive whole number", () => {
    expect(parsePage("3")).toBe(3);
    expect(parsePage(["2", "9"])).toBe(2);
  });

  it("falls back to page 1 for anything else", () => {
    for (const value of [undefined, "", "0", "-1", "1.5", "abc"]) {
      expect(parsePage(value)).toBe(1);
    }
  });
});

describe("pageCountFor", () => {
  it("rounds up, with at least one page", () => {
    expect(pageCountFor(0)).toBe(1);
    expect(pageCountFor(50)).toBe(1);
    expect(pageCountFor(51)).toBe(2);
    expect(pageCountFor(7, 5)).toBe(2);
  });
});
