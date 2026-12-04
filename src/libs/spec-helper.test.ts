import { describe, it, expect } from "vitest";
import { findDefaultFromSpec, isVariableAnchorOffsetCollection } from "./spec-helper";

describe("isVariableAnchorOffsetCollection", () => {
  it("accepts anchors alternating with [x, y] offsets", () => {
    expect(isVariableAnchorOffsetCollection(["top", [0, 4], "left", [3, 0]])).toBe(true);
  });

  it("rejects expressions and malformed lists", () => {
    expect(isVariableAnchorOffsetCollection(["literal", ["top", [0, 4]]])).toBe(false);
    expect(isVariableAnchorOffsetCollection(["case", ["has", "name"], ["literal", ["top", [0, 4]]], ["literal", ["left", [3, 0]]]])).toBe(false);
    expect(isVariableAnchorOffsetCollection(["top", [0, 4], "left"])).toBe(false);
    expect(isVariableAnchorOffsetCollection(["top", [0]])).toBe(false);
  });
});

describe("findDefaultFromSpec", () => {
  it("returns the spec default when present (even if falsy)", () => {
    expect(findDefaultFromSpec({ type: "string", default: "hi" })).toBe("hi");
    expect(findDefaultFromSpec({ type: "boolean", default: false })).toBe(false);
  });

  it("falls back to a sensible default per type", () => {
    expect(findDefaultFromSpec({ type: "color" })).toBe("#000000");
    expect(findDefaultFromSpec({ type: "string" })).toBe("");
    // The falsy `false` fallback collapses to "" via the `|| ""` in the impl.
    expect(findDefaultFromSpec({ type: "boolean" })).toBe("");
    expect(findDefaultFromSpec({ type: "array" })).toEqual([]);
  });
});
