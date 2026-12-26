import { readFileSync, writeFileSync } from "node:fs";

const VERSION = "iran-admin-1404-routing-2026-12-26";
const MIGRATION_PATH = "supabase/migrations/20261226100300_seed_private_geo_places.sql";

function readArray(path, name) {
  const source = readFileSync(path, "utf8");
  const match = source.match(new RegExp("(?:export )?const " + name + "[^=]*=\\s*(\\[[\\s\\S]*?\\]);"));
  if (!match) throw new Error("Could not locate " + name + " in " + path);
  return JSON.parse(match[1]);
}
function normalize(value) {
  return value.replace(/[يى]/g, "ی").replace(/ك/g, "ک")
    .replace(/[ةۀ]/g, "ه").replace(/[إأآ]/g, "ا")
    .replace(/[\u200c\u200f\u202a-\u202e]/g, "")
    .replace(/\s+/g, "").trim();
}
function quote(value) { return "'" + String(value).replace(/'/g, "''") + "'"; }

const provinces = readArray("src/data/iranLocations.ts", "iranLocations");
const records = readArray("src/data/iranDistanceLocations.ts", "iranDistanceLocationRecords")
  .filter((item) => item.locationType !== "urban-zone" && item.id !== "ir-city-02-02-2390");
const rows = records.map((item) => {
  const province = provinces.find((entry) => entry.name === item.province);
  const county = province?.counties.find((entry) => entry.name === item.county);
  const city = county?.cities.find((entry) => normalize(entry) === normalize(item.name));
  if (!province || !county || !city) {
    throw new Error("Missing administrative mapping for " + item.id + ": " +
      item.province + "/" + item.county + "/" + item.name);
  }
  return {
    key: item.id, provinceId: province.id, provinceName: province.name,
    countyId: county.id, countyName: county.name, cityName: city,
    normalized: normalize(city),
  };
});
if (rows.length !== 1459) throw new Error("Expected 1459 canonical cities, got " + rows.length);
if (new Set(rows.map((row) => row.key)).size !== rows.length) throw new Error("Duplicate city keys");
if (new Set(rows.map((row) => [row.provinceId,row.countyId,row.normalized].join("|"))).size !== rows.length) {
  throw new Error("Duplicate normalized administrative city records");
}
const sql = [
  "-- Generated from src/data/iranLocations.ts and src/data/iranDistanceLocations.ts.",
  "-- Canonical city catalogue only: no coordinates, GPS, or live-location fields.",
  "-- Safe to apply repeatedly; absent records are not deleted or deactivated.",
  "-- Source version: " + VERSION,
  "INSERT INTO private.geo_places (",
  "  city_key, province_id, province_name, county_id, county_name,",
  "  city_name, normalized_city_name, source_catalog_version, is_active",
  ") VALUES",
  rows.map((row) => "  (" + [
    quote(row.key), row.provinceId, quote(row.provinceName), row.countyId,
    quote(row.countyName), quote(row.cityName), quote(row.normalized),
    quote(VERSION), "true",
  ].join(", ") + ")").join(",\n"),
  "ON CONFLICT (city_key) DO UPDATE SET",
  "  province_id = EXCLUDED.province_id,",
  "  province_name = EXCLUDED.province_name,",
  "  county_id = EXCLUDED.county_id,",
  "  county_name = EXCLUDED.county_name,",
  "  city_name = EXCLUDED.city_name,",
  "  normalized_city_name = EXCLUDED.normalized_city_name,",
  "  source_catalog_version = EXCLUDED.source_catalog_version,",
  "  is_active = EXCLUDED.is_active,",
  "  updated_at = now();",
  "",
].join("\n");

if (process.argv.includes("--check")) {
  const current = readFileSync(MIGRATION_PATH, "utf8");
  if (current !== sql) throw new Error("Geo catalogue migration is stale. Regenerate it with node scripts/generate-geo-catalogue.mjs");
  console.log("Geo catalogue is current: " + rows.length + " canonical cities.");
} else {
  writeFileSync(MIGRATION_PATH, sql);
  console.log("Generated " + MIGRATION_PATH + " with " + rows.length + " canonical cities.");
}
