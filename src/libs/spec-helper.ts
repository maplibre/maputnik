/** A `text-variable-anchor-offset` value: anchors alternating with their `[x, y]` offsets */
export type VariableAnchorOffsetCollection = (string | [number, number])[];

/** Whether `value` is a literal anchor and offset list rather than an expression */
export function isVariableAnchorOffsetCollection(value: unknown): value is VariableAnchorOffsetCollection {
  return Array.isArray(value) && value.length % 2 === 0 && value.every((item, i) => i % 2 === 0
    ? typeof item === "string"
    : Array.isArray(item) && item.length === 2 && item.every(n => typeof n === "number")
  );
}

/**
 * If we don't have a default value just make one up
 */
export function findDefaultFromSpec(spec: { type: "string" | "color" | "boolean" | "array", default?: any }) {
  if (Object.prototype.hasOwnProperty.call(spec, "default")) {
    return spec.default;
  }

  const defaults = {
    "color": "#000000",
    "string": "",
    "boolean": false,
    "number": 0,
    "array": [],
  };

  return defaults[spec.type] || "";
}
