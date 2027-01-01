import { describe, expect, it } from "vitest";
import { formatMapHash, parseMapHash } from "./map-hash";

describe("map-hash", () => {
  describe("parseMapHash", () => {
    it("parses a valid #zoom/lat/lng hash", () => {
      expect(parseMapHash("#7/51/-0.5")).toEqual({ zoom: 7, lat: 51, lng: -0.5 });
      expect(parseMapHash("12.37/51.505/0")).toEqual({ zoom: 12.37, lat: 51.505, lng: 0 });
    });

    it("ignores extra bearing/pitch segments", () => {
      expect(parseMapHash("#10/40.71/-74/30/45")).toEqual({ zoom: 10, lat: 40.71, lng: -74 });
    });

    it("returns null for empty or malformed hashes", () => {
      expect(parseMapHash("")).toBeNull();
      expect(parseMapHash("#")).toBeNull();
      expect(parseMapHash("#7/51")).toBeNull();
      expect(parseMapHash("#abc/51/0")).toBeNull();
      expect(parseMapHash("#-1/51/0")).toBeNull();
      expect(parseMapHash("#7/95/0")).toBeNull();
      expect(parseMapHash("#7/51/190")).toBeNull();
    });
  });

  describe("formatMapHash", () => {
    it("formats zoom, lat, lng with MapLibre-compatible rounding", () => {
      expect(formatMapHash(7, 51, 0)).toBe("#7/51/0");
      expect(formatMapHash(1.2345, 10.123456, -20.654321)).toBe("#1.23/10.1/-20.7");
    });
  });
});
