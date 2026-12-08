import { iranLocations } from '@/data/iranLocations';

type GeoPoint = { lat: number; lon: number };
type PhotonFeature = { geometry?: { coordinates?: [number, number] }; properties?: { countrycode?: string; name?: string; city?: string } };

const GEO_CACHE_KEY = 'logiran-city-coordinates-v1';
const ROUTE_CACHE_KEY = 'logiran-road-distances-v1';
const normalize = (value: string) => value.replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, '').trim();

const provinceForCity = (city: string) => {
  for (const province of iranLocations) for (const county of province.counties) {
    if (county.cities.some(item => normalize(item) === normalize(city))) return province.name;
  }
  return '';
};

function readCache<T>(key: string): Record<string, T> {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch { return {}; }
}
function writeCache<T>(key: string, value: Record<string, T>) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be unavailable. */ }
}
async function fetchJson<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 12_000);
  try {
    const response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`Routing service returned ${response.status}`);
    return await response.json() as T;
  } finally { window.clearTimeout(timeout); }
}
async function cityCoordinates(city: string): Promise<GeoPoint> {
  const key = normalize(city);
  if (!key) throw new Error('City is required');
  const cache = readCache<{ point: GeoPoint; savedAt: number }>(GEO_CACHE_KEY);
  const cached = cache[key];
  if (cached && Date.now() - cached.savedAt < 90 * 24 * 60 * 60 * 1000) return cached.point;
  const query = [city, provinceForCity(city), 'Iran'].filter(Boolean).join(', ');
  const result = await fetchJson<{ features?: PhotonFeature[] }>(`https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=8&lang=fa`);
  const candidates = (result.features || []).filter(feature =>
    feature.geometry?.coordinates?.length === 2 &&
    (!feature.properties?.countrycode || feature.properties.countrycode.toLowerCase() === 'ir')
  );
  if (!candidates.length) throw new Error(`Could not locate city: ${city}`);
  const exact = candidates.find(feature => normalize(feature.properties?.name || feature.properties?.city || '') === key);
  const [lon, lat] = (exact || candidates[0]).geometry!.coordinates!;
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error('Invalid city coordinates');
  const point = { lat, lon };
  cache[key] = { point, savedAt: Date.now() };
  writeCache(GEO_CACHE_KEY, cache);
  return point;
}

/** Road distance between mapped city centres, not straight-line distance. */
export async function getRoadDistanceKm(fromCity: string, toCity: string): Promise<number> {
  if (normalize(fromCity) === normalize(toCity)) return 0;
  const routeKey = `${normalize(fromCity)}>${normalize(toCity)}`;
  const routes = readCache<{ km: number; savedAt: number }>(ROUTE_CACHE_KEY);
  const cached = routes[routeKey];
  if (cached && Date.now() - cached.savedAt < 30 * 24 * 60 * 60 * 1000) return cached.km;
  const [from, to] = await Promise.all([cityCoordinates(fromCity), cityCoordinates(toCity)]);
  const coordinates = `${from.lon},${from.lat};${to.lon},${to.lat}`;
  const result = await fetchJson<{ code?: string; routes?: { distance?: number }[] }>(
    `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=false&alternatives=false&steps=false`
  );
  const meters = result.routes?.[0]?.distance;
  if (result.code !== 'Ok' || !Number.isFinite(meters) || !meters || meters <= 0) throw new Error('No road route found');
  const km = Math.round(meters / 1000);
  routes[routeKey] = { km, savedAt: Date.now() };
  writeCache(ROUTE_CACHE_KEY, routes);
  return km;
}
