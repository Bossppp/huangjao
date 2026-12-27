import { z } from "zod";
import { screenerSchema, type Screener } from "@/lib/validation/screener";

/**
 * What this device entered most recently, offered as one-tap picks: the areas
 * in each address picker and the screener's own details.
 *
 * A health worker screens one village after another, so the same province,
 * district and sub-district — and the same worker — come up all day.
 * localStorage rather than sessionStorage because that holds across days too.
 *
 * Areas are kept as ids only. The screener entries hold a name and phone
 * number, but those belong to whoever fills the survey in, never to anyone
 * they screened: nothing about a screened person is kept. Storage that is
 * plain to anyone holding the phone is acceptable on those terms — there is no
 * safer client-side store without a backend.
 *
 * The key predates the screener list; `screener` defaults to empty so the
 * areas already stored under it still parse.
 */
const KEY = "huangjao.recentAreas.v1";
const LIMIT = 3;

const areaIds = z.array(z.number().int()).max(LIMIT);

const recentSchema = z.object({
  province: areaIds,
  district: areaIds,
  subDistrict: areaIds,
  screener: z.array(screenerSchema).max(LIMIT).default([]),
});

type Recent = z.output<typeof recentSchema>;
type AreaLevel = "province" | "district" | "subDistrict";

const AREA_LEVELS: AreaLevel[] = ["province", "district", "subDistrict"];
const EMPTY: Recent = { province: [], district: [], subDistrict: [], screener: [] };

// Browser only — the wizard is loaded with `ssr: false`, so every caller is.
export function readRecent(): Recent {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = recentSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : EMPTY;
  } catch {
    return EMPTY;
  }
}

function write(next: Recent): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: the forms still work, they just have no
    // shortcuts.
  }
}

/** Moves each picked id to the front of its list, keeping the newest three. */
export function rememberAreas(picked: Record<AreaLevel, number>): void {
  const current = readRecent();
  const next = { ...current };
  for (const level of AREA_LEVELS) {
    next[level] = [picked[level], ...current[level].filter((id) => id !== picked[level])].slice(
      0,
      LIMIT,
    );
  }
  write(next);
}

/** Moves the screener to the front, keeping the newest three. One phone number is one person. */
export function rememberScreener(screener: Screener): void {
  const current = readRecent();
  write({
    ...current,
    screener: [screener, ...current.screener.filter((s) => s.phone !== screener.phone)].slice(
      0,
      LIMIT,
    ),
  });
}
