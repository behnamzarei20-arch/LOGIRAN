import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

const cataloguePath = resolve("src/data/iranDistanceLocations.ts");
const source = readFileSync(cataloguePath, "utf8");
const match = source.match(/const iranDistanceLocationRecords:\s*IranDistanceLocation\[\]\s*=\s*(\[[\s\S]*?\n\]);/);
if (!match) throw new Error("Cannot parse iranDistanceLocationRecords");
const raw = JSON.parse(match[1]);

const normalize = (value) => value.normalize("NFKC")
  .replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[ۀة]/g, "ه")
  .replace(/[\u200c\u200f\s]/g, "");

const seen = new Set();
const locations = [];
for (const item of raw) {
  if (item.locationType === "urban-zone") continue;
  const key = [normalize(item.province), normalize(item.name), item.latitude, item.longitude].join("|");
  if (seen.has(key)) continue;
  seen.add(key);
  if (!Number.isFinite(item.latitude) || !Number.isFinite(item.longitude)) {
    throw new Error("Missing city-centre coordinates: " + item.id + " " + item.name);
  }
  locations.push({
    id: item.id, name: item.name, province: item.province, county: item.county,
    latitude: item.latitude, longitude: item.longitude
  });
}

if (raw.length !== 1481 || locations.length !== 1459) {
  throw new Error("Unexpected catalogue sizes: raw=" + raw.length + ", canonical=" + locations.length + " (expected 1481 / 1459)");
}

// Island destinations use the final mainland road-access point in their province.
// Distances to/from the island are measured to that road-access endpoint.
const roadAccessProxyById = new Map([
  ["ir-city-18-01-1516", "ir-city-18-07-1525"], // Khark -> Bandar Rig (nearest mainland road-access city)
  ["ir-city-22-02-1572", "ir-city-22-02-1567"]  // Hormoz -> Bandar Abbas
]);
const locationsById = new Map(locations.map(location => [location.id, location]));
const routeLocations = locations.map(location => {
  const proxyId = roadAccessProxyById.get(location.id);
  if (!proxyId) return location;
  const proxy = locationsById.get(proxyId);
  if (!proxy || proxy.province !== location.province) {
    throw new Error("Invalid same-province road-access proxy for " + location.id + ": " + proxyId);
  }
  return { ...proxy, id: location.id, roadAccessProxyId: proxy.id, roadAccessProxyName: proxy.name };
});

const pairCount = locations.length * (locations.length - 1) / 2;
const blockSize = 50;
const blocks = [];
for (let start = 0; start < locations.length; start += blockSize) {
  blocks.push({ start, end: Math.min(start + blockSize, locations.length) });
}
const matrix = Buffer.alloc(pairCount * 2);
const missing = [];
let completedBlocks = 0;

function packedIndex(i, j) {
  if (i > j) [i, j] = [j, i];
  if (i === j) throw new Error("Diagonal values are not stored");
  return i * (2 * locations.length - i - 1) / 2 + (j - i - 1);
}

async function fetchTable(url) {
  let lastError;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(90000) });
      if (!response.ok) throw new Error("OSRM HTTP " + response.status);
      const data = await response.json();
      if (data.code !== "Ok" || !Array.isArray(data.distances)) {
        throw new Error("OSRM table failed: " + (data.code || "unknown"));
      }
      return data.distances;
    } catch (error) {
      lastError = error;
      if (attempt < 4) await new Promise(resolve => setTimeout(resolve, attempt * 1200));
    }
  }
  throw lastError;
}

for (let a = 0; a < blocks.length; a++) {
  for (let b = a; b < blocks.length; b++) {
    const left = blocks[a], right = blocks[b];
    const same = a === b;
    const points = same
      ? routeLocations.slice(left.start, left.end)
      : [...routeLocations.slice(left.start, left.end), ...routeLocations.slice(right.start, right.end)];
    const coords = points.map(p => p.longitude + "," + p.latitude).join(";");
    const sourceIndexes = Array.from({ length: left.end - left.start }, (_, i) => i).join(";");
    const destinationOffset = same ? 0 : left.end - left.start;
    const destinationIndexes = Array.from({ length: right.end - right.start }, (_, i) => destinationOffset + i).join(";");
    const url = "http://127.0.0.1:5000/table/v1/driving/" + coords
      + "?sources=" + sourceIndexes + "&destinations=" + destinationIndexes + "&annotations=distance";
    const distances = await fetchTable(url);

    for (let row = 0; row < left.end - left.start; row++) {
      for (let col = 0; col < right.end - right.start; col++) {
        const i = left.start + row;
        const j = right.start + col;
        if (i >= j) continue;
        const meters = distances[row]?.[col];
        if (!Number.isFinite(meters) || meters < 0) {
          missing.push({ from: locations[i].id, to: locations[j].id, fromName: locations[i].name, toName: locations[j].name });
          continue;
        }
        const km = Math.round(meters / 1000);
        if (km > 65534) throw new Error("Distance exceeds Uint16 storage range: " + km + " km");
        matrix.writeUInt16LE(km, packedIndex(i, j) * 2);
      }
    }
    completedBlocks++;
  }
  console.log("Completed source block " + (a + 1) + "/" + blocks.length + "; table blocks " + completedBlocks + "/" + (blocks.length * (blocks.length + 1) / 2));
}

const outputDirectory = resolve("src/data");
mkdirSync(outputDirectory, { recursive: true });
const reportPath = resolve(outputDirectory, "iranIntercityDistanceMatrix.report.json");
const report = {
  source: "OpenStreetMap Geofabrik Iran extract + self-hosted OSRM car profile",
  attribution: "© OpenStreetMap contributors (ODbL)",
  roadAccessProxies: Object.fromEntries([...roadAccessProxyById].map(([id, proxyId]) => [id, { proxyId, proxyName: locationsById.get(proxyId).name }])),
  generatedAt: new Date().toISOString(),
  cityCount: locations.length,
  uniquePairCount: pairCount,
  completedTableRequests: completedBlocks,
  missingPairCount: missing.length,
  missingPairsSample: missing.slice(0, 100)
};
writeFileSync(reportPath, JSON.stringify(report, null, 2) + "\n");

if (missing.length) {
  throw new Error("OSRM could not route " + missing.length + " of " + pairCount + " city pairs. See " + reportPath);
}

const binaryPath = resolve(outputDirectory, "iranIntercityDistanceMatrix.bin");
const metadataPath = resolve(outputDirectory, "iranIntercityDistanceMatrix.meta.json");
writeFileSync(binaryPath, matrix);
writeFileSync(metadataPath, JSON.stringify({
  schemaVersion: 1,
  encoding: "uint16-le-triangular-upper",
  distanceUnit: "km",
  directionPolicy: "one shared value per unordered city pair",
  cityCount: locations.length,
  pairCount,
  missingValue: null,
  source: "OpenStreetMap Geofabrik Iran extract + self-hosted OSRM car profile",
  attribution: "© OpenStreetMap contributors (ODbL)",
  roadAccessPolicy: "Island locations use the last mainland road-access point in the same province; the same shared road distance is used in both directions.",
  roadAccessProxies: Object.fromEntries([...roadAccessProxyById].map(([id, proxyId]) => [id, { proxyId, proxyName: locationsById.get(proxyId).name }])),
  generatedAt: report.generatedAt,
  locations: locations.map(location => ({ ...location, ...(roadAccessProxyById.has(location.id) ? { roadAccessProxyId: roadAccessProxyById.get(location.id), roadAccessProxyName: locationsById.get(roadAccessProxyById.get(location.id)).name } : {}) }))
}, null, 2) + "\n");

if (matrix.length !== pairCount * 2) throw new Error("Generated binary has an invalid byte length");
console.log(JSON.stringify({ ...report, binaryPath, metadataPath, binaryBytes: matrix.length }, null, 2));
