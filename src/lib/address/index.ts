/**
 * Thai administrative areas: province → district → sub-district.
 *
 * The data (src/lib/address/thai-address.json, built by
 * scripts/build-thai-address.mjs) is ~115 KB gzipped, so it is never part of
 * the first bundle: `loadThaiAddress()` pulls it in on first use, and the
 * service worker keeps the chunk for every visit after that.
 *
 * Names are the same place in two scripts. What gets stored and sent is
 * always the id and the Thai name; English is for display on /en only.
 */

export type Area = { id: number; th: string; en: string };

type Raw = {
  p: [number, string, string][];
  d: [number, number, string, string][];
  s: [number, number, string, string][];
};

export type ThaiAddress = {
  provinces: Area[];
  districtsOf(provinceId: number): Area[];
  subDistrictsOf(districtId: number): Area[];
  province(id: number): Area | undefined;
  district(id: number): Area | undefined;
  subDistrict(id: number): Area | undefined;
};

function groupBy(rows: [number, number, string, string][]) {
  const byId = new Map<number, Area>();
  const byParent = new Map<number, Area[]>();
  for (const [id, parent, th, en] of rows) {
    const area = { id, th, en };
    byId.set(id, area);
    const siblings = byParent.get(parent);
    if (siblings) siblings.push(area);
    else byParent.set(parent, [area]);
  }
  return { byId, byParent };
}

function index(raw: Raw): ThaiAddress {
  const collator = new Intl.Collator("th");
  const byName = (a: Area, b: Area) => collator.compare(a.th, b.th);

  const provinces = raw.p.map(([id, th, en]) => ({ id, th, en })).sort(byName);
  const provinceById = new Map(provinces.map((p) => [p.id, p]));
  const districts = groupBy(raw.d);
  const subDistricts = groupBy(raw.s);
  for (const list of districts.byParent.values()) list.sort(byName);
  for (const list of subDistricts.byParent.values()) list.sort(byName);

  return {
    provinces,
    districtsOf: (provinceId) => districts.byParent.get(provinceId) ?? [],
    subDistrictsOf: (districtId) => subDistricts.byParent.get(districtId) ?? [],
    province: (id) => provinceById.get(id),
    district: (id) => districts.byId.get(id),
    subDistrict: (id) => subDistricts.byId.get(id),
  };
}

let pending: Promise<ThaiAddress> | null = null;

/** Loads and indexes the dataset once; every caller shares the same promise. */
export function loadThaiAddress(): Promise<ThaiAddress> {
  pending ??= import("./thai-address.json").then((m) => index(m.default as Raw));
  return pending;
}
