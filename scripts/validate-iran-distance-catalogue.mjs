import { readFileSync } from "node:fs";

function readArray(path, exportName) {
  const source = readFileSync(path, "utf8");
  const escaped = exportName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = source.match(new RegExp(`(?:export )?const ${escaped}[^=]*=\\s*(\\[[\\s\\S]*\\]);?\\s*$`));
  if (!match) throw new Error(`Could not locate ${exportName} array in ${path}`);
  return JSON.parse(match[1]);
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function validIranPoint(lat, lon) {
  return Number.isFinite(lat) && Number.isFinite(lon)
    && lat >= 24 && lat <= 41 && lon >= 43 && lon <= 64;
}

const unresolvedDocument = readFileSync("docs/data/iran-distance-unresolved-cities.md", "utf8");
const locations = readArray("src/data/iranDistanceLocations.ts", "iranDistanceLocationRecords");
const countyCenters = readArray("src/data/iranCountyCenters.ts", "iranCountyCenters");
const freightHubs = readArray("src/data/iranFreightHubCandidates.ts", "iranFreightHubCandidates");
const roadTerminals = readArray("src/data/iranRoadTerminalLocations.ts", "iranRoadTerminalLocations");

assert(locations.length === 1481, `Expected 1481 city locations, got ${locations.length}`);
const locationIds = new Set(locations.map((item) => item.id));
const canonicalLocations = locations.filter((item) =>
  item.locationType !== "urban-zone" && item.id !== "ir-city-02-02-2390"
);
assert(canonicalLocations.length === 1459, `Expected 1459 canonical routing locations, got ${canonicalLocations.length}`);
const canonicalKeys = canonicalLocations.map((item) =>
  [item.province, item.name, item.latitude, item.longitude].join("|")
);
assert(new Set(canonicalKeys).size === canonicalLocations.length, "Duplicate canonical routing locations found");
assert(locationIds.size === locations.length, "Duplicate city location IDs found");

let locatedCities = 0;
for (const item of locations) {
  assert(item.id && item.name && item.province && item.county, `Missing identity fields: ${item.id}`);
  const hasLat = item.latitude !== null;
  const hasLon = item.longitude !== null;
  assert(hasLat === hasLon, `Incomplete coordinate pair: ${item.name}`);
  if (hasLat) {
    assert(validIranPoint(item.latitude, item.longitude), `Out-of-range coordinate: ${item.name}`);
    assert(item.coordinateSource !== "unmatched", `Coordinate source missing: ${item.name}`);
    locatedCities++;
  } else {
    assert(item.coordinateSource === "unmatched", `Unmatched city has a source: ${item.name}`);
  }
}
assert(locatedCities >= 1444, `Expected at least 1444 located cities, got ${locatedCities}`);
for (const item of locations.filter((entry) => entry.locationType === "urban-zone")) {
  const parent = locations.find((entry) => entry.id === item.parentLocationId);
  assert(parent && parent.latitude === item.latitude && parent.longitude === item.longitude, `Invalid urban-zone parent mapping: ${item.id}`);
}

const unresolvedIds = [...unresolvedDocument.matchAll(/`(ir-city-[^\`]+)`/g)].map((match) => match[1]).sort();
const expectedUnresolvedIds = locations.filter((item) => item.latitude === null).map((item) => item.id).sort();
assert(unresolvedIds.length === expectedUnresolvedIds.length, `Unresolved-city document has ${unresolvedIds.length} IDs; catalogue has ${expectedUnresolvedIds.length} missing coordinate records`);
assert(unresolvedIds.every((id, index) => id === expectedUnresolvedIds[index]), "Unresolved-city document IDs do not match catalogue records with null coordinates");
assert(unresolvedDocument.includes(`تعداد فعلی: ${expectedUnresolvedIds.length} شهر`), "Unresolved-city document count does not match catalogue");

assert(countyCenters.length === 484, `Expected 484 county centers, got ${countyCenters.length}`);
assert(new Set(countyCenters.map((item) => item.countySourceId)).size === 484, "Duplicate county center IDs found");
for (const item of countyCenters) {
  assert(locationIds.has(item.locationId), `County center points to missing city: ${item.countyName}`);
  assert(validIranPoint(item.latitude, item.longitude), `Invalid county center coordinate: ${item.countyName}`);
}

assert(freightHubs.length === 39, `Expected 39 freight hub candidates, got ${freightHubs.length}`);
assert(new Set(freightHubs.map((item) => item.id)).size === freightHubs.length, "Duplicate freight hub IDs found");
for (const item of freightHubs) {
  const hasLat = item.latitude !== null;
  const hasLon = item.longitude !== null;
  assert(hasLat === hasLon, `Incomplete freight hub coordinate pair: ${item.name}`);
  if (hasLat) assert(validIranPoint(item.latitude, item.longitude), `Invalid freight hub coordinate: ${item.name}`);
}

assert(roadTerminals.length === 16, `Expected 16 UN/LOCODE road terminals, got ${roadTerminals.length}`);
assert(new Set(roadTerminals.map((item) => item.unlocode)).size === roadTerminals.length, "Duplicate UN/LOCODE road terminal codes found");
for (const item of roadTerminals) {
  assert(locationIds.has(item.locationId), `Road terminal points to missing city: ${item.name}`);
  assert(validIranPoint(item.latitude, item.longitude), `Invalid road terminal coordinate: ${item.name}`);
}

console.log(JSON.stringify({
  cityLocations: locations.length,
  locatedCities,
  missingCityCoordinates: locations.length - locatedCities,
  countyCenters: countyCenters.length,
  freightHubCandidates: freightHubs.length,
  unlocodeRoadTerminals: roadTerminals.length,
  freightHubsWithCoordinates: freightHubs.filter((item) => item.latitude !== null).length
}, null, 2));
