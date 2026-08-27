/**
 * localStorage persistence for mock mode.
 *
 * Holds everything the demo mutates: who is signed in, the assessments they
 * submit, and the handful of user fields those submissions change. Seed data
 * itself is never copied in — only overrides — so editing seed.ts takes effect
 * without forcing users to clear storage.
 *
 * SSR-safety: nothing here may run during render. Every caller is inside a
 * React Query `queryFn` or an event handler, both of which are client-only.
 */

import type { Gender, RiskLevel, Role } from "../types";
import { SEED_ASSESSMENTS, type SeedAssessment } from "./seed";

const STORAGE_KEY = "huangjao.mock.v1";

export type MockSession = { kind: "user" | "doctor"; id: string } | null;

/** Fields a signed-in user can change from inside the app. */
export type UserOverride = {
  role?: Role;
  riskLevel?: RiskLevel | null;
  onboardedAt?: string | null;
  hospitalNumber?: string | null;
  pin?: string;
};

type MockState = {
  session: MockSession;
  assessments: SeedAssessment[];
  userOverrides: Record<string, UserOverride>;
  /** Accounts created through the register form, keyed by id. */
  registered: Record<string, RegisteredUser>;
};

export type RegisteredUser = {
  id: string;
  email: string;
  password: string;
  pin: string | null;
  prefix: string;
  firstName: string;
  lastName: string;
  phone: string;
  idCard: string | null;
  address: string | null;
  gender: Gender;
  /** ISO calendar date, "YYYY-MM-DD". */
  dateOfBirth: string;
};

function emptyState(): MockState {
  return {
    session: null,
    assessments: [...SEED_ASSESSMENTS],
    userOverrides: {},
    registered: {},
  };
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function readState(): MockState {
  if (!isBrowser()) return emptyState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    // Spread over a fresh empty state so a payload written by an older build
    // (missing a key we've since added) still loads instead of throwing.
    return { ...emptyState(), ...(JSON.parse(raw) as Partial<MockState>) };
  } catch {
    return emptyState();
  }
}

function writeState(state: MockState): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Quota or private-mode failure — the demo keeps working in memory for
    // this page view, which is good enough.
  }
}

export function updateState(fn: (state: MockState) => MockState): MockState {
  const next = fn(readState());
  writeState(next);
  return next;
}

/** Wipe every local change and fall back to the seed fixture. */
export function resetMockStore(): void {
  if (!isBrowser()) return;
  window.localStorage.removeItem(STORAGE_KEY);
}

// ── Session ──────────────────────────────────────────────────────────────

export function getSession(): MockSession {
  return readState().session;
}

export function setSession(session: MockSession): void {
  updateState((s) => ({ ...s, session }));
}

// ── Assessments ──────────────────────────────────────────────────────────

export function getAssessments(userId: string): SeedAssessment[] {
  return readState()
    .assessments.filter((a) => a.userId === userId)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
}

export function addAssessment(assessment: SeedAssessment): void {
  updateState((s) => ({ ...s, assessments: [...s.assessments, assessment] }));
}

// ── User overrides ───────────────────────────────────────────────────────

export function getOverride(userId: string): UserOverride {
  return readState().userOverrides[userId] ?? {};
}

export function setOverride(userId: string, patch: UserOverride): void {
  updateState((s) => ({
    ...s,
    userOverrides: {
      ...s.userOverrides,
      [userId]: { ...s.userOverrides[userId], ...patch },
    },
  }));
}

// ── Registered accounts ──────────────────────────────────────────────────

export function getRegistered(): RegisteredUser[] {
  return Object.values(readState().registered);
}

export function addRegistered(user: RegisteredUser): void {
  updateState((s) => ({ ...s, registered: { ...s.registered, [user.id]: user } }));
}
