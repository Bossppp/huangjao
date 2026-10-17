import { z } from "zod";

/**
 * The areas this device picked most recently, offered first in each picker.
 *
 * A health worker screens one village after another, so the same province,
 * district and sub-district come up all day. localStorage rather than
 * sessionStorage because that holds across days too.
 *
 * Only area ids are kept — never a name, phone number or house number — so
 * what sits on the device says where the worker has been working, nothing
 * about anyone they screened. That is also why storage that is plain to anyone
 * holding the phone is acceptable here: there is no safer client-side store
 * without a backend, so the defence is keeping nothing worth reading.
 */
const KEY = "huangjao.recentAreas.v1";
const LIMIT = 3;

const recentSchema = z.object({
  province: z.array(z.number().int()).max(LIMIT),
  district: z.array(z.number().int()).max(LIMIT),
  subDistrict: z.array(z.number().int()).max(LIMIT),
});

export type RecentAreas = z.infer<typeof recentSchema>;
export type AreaLevel = keyof RecentAreas;

const EMPTY: RecentAreas = { province: [], district: [], subDistrict: [] };

// Browser only — the wizard is loaded with `ssr: false`, so every caller is.
export function readRecentAreas(): RecentAreas {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = recentSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : EMPTY;
  } catch {
    return EMPTY;
  }
}

/** Moves each picked id to the front of its list, keeping the newest three. */
export function rememberAreas(picked: { [L in AreaLevel]: number }): void {
  const current = readRecentAreas();
  const next = Object.fromEntries(
    (Object.keys(EMPTY) as AreaLevel[]).map((level) => [
      level,
      [picked[level], ...current[level].filter((id) => id !== picked[level])].slice(0, LIMIT),
    ]),
  ) as RecentAreas;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: the picker still works, it just has no
    // shortcuts.
  }
}
