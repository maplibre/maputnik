export type ParsedMapHash = {
  zoom: number;
  lat: number;
  lng: number;
};

/**
 * Parses a `#zoom/lat/lng` URL hash into numeric coordinates and zoom level.
 * Returns `null` if the hash is empty or invalid.
 */
export function parseMapHash(hash: string): ParsedMapHash | null {
  const cleaned = hash.replace(/^#/, "");
  if (!cleaned) {
    return null;
  }

  const parts = cleaned.split("/");
  if (parts.length < 3) {
    return null;
  }

  const zoom = Number(parts[0]);
  const lat = Number(parts[1]);
  const lng = Number(parts[2]);

  if (
    !Number.isFinite(zoom) ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    zoom < 0 ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return null;
  }

  return { zoom, lat, lng };
}

/**
 * Formats a map view as a `#zoom/lat/lng` URL hash matching MapLibre GL's precision.
 */
export function formatMapHash(zoom: number, lat: number, lng: number): string {
  const roundedZoom = Math.round(zoom * 100) / 100;
  const precision = Math.ceil((roundedZoom * Math.LN2 + Math.log(512 / 360 / 0.5)) / Math.LN10);
  const multiplier = Math.pow(10, Math.max(0, precision));
  const roundedLng = Math.round(lng * multiplier) / multiplier;
  const roundedLat = Math.round(lat * multiplier) / multiplier;
  return `#${roundedZoom}/${roundedLat}/${roundedLng}`;
}
