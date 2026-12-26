import { iranDistanceLocations } from "@/data/iranDistanceLocations";

export type CanonicalGeoPlace = {
  cityKey: string;
  cityName: string;
  provinceName: string;
  countyName: string;
};

export function normalizeGeoName(value: string): string {
  return value
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[ةۀ]/g, "ه")
    .replace(/[إأآ]/g, "ا")
    .replace(/[\u200c\u200f\u202a-\u202e]/g, "")
    .replace(/\s+/g, "")
    .trim();
}

const canonicalPlaces: CanonicalGeoPlace[] = iranDistanceLocations.map((location) => ({
  cityKey: location.id,
  cityName: location.name,
  provinceName: location.province,
  countyName: location.county,
}));

const byKey = new Map<string, CanonicalGeoPlace>(canonicalPlaces.map((place) => [place.cityKey, place] as const));

export function getCanonicalGeoPlace(cityKey: string): CanonicalGeoPlace | null {
  return byKey.get(cityKey) ?? null;
}

/**
 * Resolve a selected administrative city to the exact key seeded into private.geo_places.
 * County and province should be supplied whenever available to disambiguate same-name cities.
 */
export function resolveCanonicalCityKey(
  cityName: string,
  provinceName?: string | null,
  countyName?: string | null,
): string | null {
  const city = normalizeGeoName(cityName);
  if (!city || city === normalizeGeoName("__nearby__") || city === normalizeGeoName("__all__")) return null;
  const province = provinceName ? normalizeGeoName(provinceName) : null;
  const county = countyName ? normalizeGeoName(countyName) : null;
  const matches = canonicalPlaces.filter((place) =>
    normalizeGeoName(place.cityName) === city &&
    (!province || normalizeGeoName(place.provinceName) === province) &&
    (!county || normalizeGeoName(place.countyName) === county)
  );
  return matches.length === 1 ? matches[0].cityKey : null;
}
