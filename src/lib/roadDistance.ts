import { iranLocations } from '@/data/iranLocations';
import { getGeneratedOfflineIntercityDistanceKm, getOfflineIntercityDistanceKm, resolveIranCity, resolveIranDistanceLocation } from '@/data/iranIntercityDistances';

type GeoPoint = { lat: number; lon: number };
type PhotonFeature = { geometry?: { coordinates?: [number, number] }; properties?: { countrycode?: string; name?: string; city?: string } };
type CachedRoute = { key: string; km: number; savedAt: number };

const GEO_CACHE_KEY = 'logiran-city-coordinates-v1';
const ROUTE_CACHE_KEY = 'logiran-road-distances-v1';
const ROUTE_DB_NAME = 'logiran-road-distance-cache';
const ROUTE_STORE_NAME = 'routes';
const normalize = (value: string) => value.trim().replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[ةۀ]/g, 'ه').replace(/[إأآ]/g, 'ا').replace(/[\u200c\u200f\u202a-\u202e]/g, '').replace(/\s+/g, '');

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

let routeDbPromise: Promise<IDBDatabase | null> | undefined;
function openRouteDatabase(): Promise<IDBDatabase | null> {
  if (routeDbPromise) return routeDbPromise;
  routeDbPromise = new Promise(resolve => {
    if (typeof indexedDB === 'undefined') { resolve(null); return; }
    try {
      const request = indexedDB.open(ROUTE_DB_NAME, 1);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(ROUTE_STORE_NAME)) {
          database.createObjectStore(ROUTE_STORE_NAME, { keyPath: 'key' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch { resolve(null); }
  });
  return routeDbPromise;
}

async function readStoredRoute(key: string): Promise<CachedRoute | null> {
  const database = await openRouteDatabase();
  if (!database) return null;
  return new Promise(resolve => {
    try {
      const request = database.transaction(ROUTE_STORE_NAME, 'readonly').objectStore(ROUTE_STORE_NAME).get(key);
      request.onsuccess = () => {
        const value = request.result as CachedRoute | undefined;
        resolve(value && Number.isFinite(value.km) && value.km >= 0 ? value : null);
      };
      request.onerror = () => resolve(null);
    } catch { resolve(null); }
  });
}

async function storeRoute(route: CachedRoute): Promise<boolean> {
  const database = await openRouteDatabase();
  if (!database) return false;
  return new Promise(resolve => {
    try {
      const transaction = database.transaction(ROUTE_STORE_NAME, 'readwrite');
      transaction.objectStore(ROUTE_STORE_NAME).put(route);
      transaction.oncomplete = () => resolve(true);
      transaction.onerror = () => resolve(false);
      transaction.onabort = () => resolve(false);
    } catch { resolve(false); }
  });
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

  // Use bundled coordinates before geocoding so known Iranian cities remain routable offline.
  const catalogueCity = resolveIranDistanceLocation(city);
  if (catalogueCity && catalogueCity.latitude !== null && catalogueCity.longitude !== null) {
    const point = { lat: catalogueCity.latitude, lon: catalogueCity.longitude };
    cache[key] = { point, savedAt: Date.now() };
    writeCache(GEO_CACHE_KEY, cache);
    return point;
  }

  const referenceCity = resolveIranCity(city);
  if (referenceCity) {
    const point = { lat: referenceCity.lat, lon: referenceCity.lng };
    cache[key] = { point, savedAt: Date.now() };
    writeCache(GEO_CACHE_KEY, cache);
    return point;
  }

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

/** Road distance between city centres. The built-in 71-city matrix is authoritative for covered cities; OSRM serves other cities, with a coordinate-based estimate as a last resort. */
export async function getRoadDistanceKm(fromCity: string, toCity: string): Promise<number> {
  if (normalize(fromCity) === normalize(toCity)) return 0;
  const routeKey = `${normalize(fromCity)}>${normalize(toCity)}`;
  const reverseRouteKey = `${normalize(toCity)}>${normalize(fromCity)}`;
  const generatedDistance = await getGeneratedOfflineIntercityDistanceKm(fromCity, toCity);
  if (typeof generatedDistance === 'number') return generatedDistance;
  const matrixDistance = getOfflineIntercityDistanceKm(fromCity, toCity)?.distanceKm;

  // Use the existing reference matrix for its 71 covered cities if the generated national asset is not yet available. This avoids stale device caches
  // or live routing results replacing the agreed city-centre reference distance.
  if (typeof matrixDistance === 'number' && matrixDistance > 0) return matrixDistance;

  // IndexedDB is persistent and asynchronous, and supports offline reuse.
  const storedRoute = (await readStoredRoute(routeKey)) || (await readStoredRoute(reverseRouteKey));
  if (storedRoute) return storedRoute.km;

  // Migrate a still-valid entry from the previous localStorage cache when present.
  const legacyRoutes = readCache<{ km: number; savedAt: number }>(ROUTE_CACHE_KEY);
  const legacyRoute = legacyRoutes[routeKey] || legacyRoutes[reverseRouteKey];
  if (legacyRoute && Date.now() - legacyRoute.savedAt < 30 * 24 * 60 * 60 * 1000) {
    await storeRoute({ key: routeKey, km: legacyRoute.km, savedAt: legacyRoute.savedAt });
    await storeRoute({ key: reverseRouteKey, km: legacyRoute.km, savedAt: legacyRoute.savedAt });
    return legacyRoute.km;
  }

  let resolvedPoints: [GeoPoint, GeoPoint] | undefined;
  try {
    resolvedPoints = await Promise.all([cityCoordinates(fromCity), cityCoordinates(toCity)]);
    const [from, to] = resolvedPoints;

    // When offline, derive a clearly approximate city-centre road distance from
    // bundled/cached coordinates instead of rejecting every pair absent from the matrix.
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const radians = (degrees: number) => degrees * Math.PI / 180;
      const dLat = radians(to.lat - from.lat);
      const dLon = radians(to.lon - from.lon);
      const lat1 = radians(from.lat);
      const lat2 = radians(to.lat);
      const haversine = 2 * 6371 * Math.asin(Math.sqrt(
        Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2
      ));
      const estimatedRoadKm = Math.round(haversine * 1.25);
      if (Number.isFinite(estimatedRoadKm) && estimatedRoadKm > 0) return estimatedRoadKm;
      throw new Error('Could not estimate offline city-centre distance');
    }
    const coordinates = `${from.lon},${from.lat};${to.lon},${to.lat}`;
    const result = await fetchJson<{ code?: string; routes?: { distance?: number }[] }>(
      `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=false&alternatives=false&steps=false`
    );
    const meters = result.routes?.[0]?.distance;
    if (result.code !== 'Ok' || !Number.isFinite(meters) || !meters || meters <= 0) throw new Error('No road route found');
    const km = Math.round(meters / 1000);
    const savedAt = Date.now();
    const savedForward = await storeRoute({ key: routeKey, km, savedAt });
    await storeRoute({ key: reverseRouteKey, km, savedAt });
    if (!savedForward) {
      legacyRoutes[routeKey] = { km, savedAt };
      legacyRoutes[reverseRouteKey] = { km, savedAt };
      writeCache(ROUTE_CACHE_KEY, legacyRoutes);
    }
    return km;
  } catch (error) {
    if (typeof matrixDistance === 'number' && matrixDistance > 0) return matrixDistance;

    // For cities outside the offline matrix, do not leave the load without a distance
    // when geocoding succeeds but the routing service is unavailable. This is explicitly
    // a road-distance estimate (great-circle distance × 1.25), not an OSRM route.
    try {
      const [from, to] = resolvedPoints || await Promise.all([cityCoordinates(fromCity), cityCoordinates(toCity)]);
      const radians = (degrees: number) => degrees * Math.PI / 180;
      const dLat = radians(to.lat - from.lat);
      const dLon = radians(to.lon - from.lon);
      const lat1 = radians(from.lat);
      const lat2 = radians(to.lat);
      const haversine = 2 * 6371 * Math.asin(Math.sqrt(
        Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2
      ));
      const estimatedRoadKm = Math.round(haversine * 1.25);
      if (Number.isFinite(estimatedRoadKm) && estimatedRoadKm > 0) return estimatedRoadKm;
    } catch { /* Geocoding may also be unavailable; do not invent a distance. */ }
    throw error;
  }
}
