import { getGeneratedOfflineIntercityDistanceKm } from '@/data/iranIntercityDistances';

/**
 * Returns the shared city-centre road distance from the bundled OSM/OSRM matrix.
 * This lookup is intentionally offline-only: no geocoding, public routing service,
 * straight-line approximation, legacy matrix, or device-specific route cache.
 */
export async function getRoadDistanceKm(fromLocation: string, toLocation: string): Promise<number> {
  const distanceKm = await getGeneratedOfflineIntercityDistanceKm(fromLocation, toLocation);
  if (typeof distanceKm !== 'number' || !Number.isFinite(distanceKm) || distanceKm < 0) {
    throw new Error('مسافت این مسیر در بانک آفلاین پیدا نشد یا فایل بانک در دسترس نیست.');
  }
  return distanceKm;
}
