// Builds src/lib/address/thai-address.json from a checkout of
// https://github.com/kongvut/thai-province-data (MIT, © Kongvut Sangkla).
//
//   node scripts/build-thai-address.mjs <path-to-thai-province-data>
//
// Keeps only what the address picker needs — id, parent id, Thai and English
// name — as positional arrays, which takes the source's ~3.2 MB down to
// ~420 KB (~115 KB gzipped). Rows with `deleted_at` set are dropped.
//
// Re-run when the dataset publishes boundary changes; the output is committed.

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const source = process.argv[2];
if (!source) {
  console.error("usage: node scripts/build-thai-address.mjs <path-to-thai-province-data>");
  process.exit(1);
}

const read = (name) =>
  JSON.parse(readFileSync(join(source, "api", "latest", name), "utf8")).filter(
    (row) => !row.deleted_at,
  );

const provinces = read("province.json").map((p) => [p.id, p.name.th, p.name.en]);
const districts = read("district.json").map((d) => [d.id, d.province_id, d.name.th, d.name.en]);
const subDistricts = read("sub_district.json").map((s) => [
  s.id,
  s.district_id,
  s.name.th,
  s.name.en,
]);

const out = new URL("../src/lib/address/thai-address.json", import.meta.url);
writeFileSync(out, JSON.stringify({ p: provinces, d: districts, s: subDistricts }) + "\n");

console.log(
  `wrote ${provinces.length} provinces, ${districts.length} districts, ${subDistricts.length} sub-districts`,
);
