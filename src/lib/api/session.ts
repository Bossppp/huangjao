"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Which *kind* of actor is signed in — the one thing the layout guards need
 * before any data arrives.
 *
 * The profile itself always comes from the API (`useMe` / `useDoctorMe`); this
 * store holds only the discriminator, because a doctor and a patient hit
 * different endpoints and live in different route groups. Without it, a
 * signed-in doctor visiting a patient route would look identical to a
 * signed-out visitor (both 401 on /me) and get bounced to login instead of to
 * the portal.
 *
 * Written on login, cleared on logout, persisted so a refresh doesn't drop it.
 */

export type SessionKind = "user" | "doctor";

type SessionState = {
  kind: SessionKind | null;
  /** False until the persisted value has been read back on the client. */
  hydrated: boolean;
  signIn: (kind: SessionKind) => void;
  signOut: () => void;
  setHydrated: () => void;
};

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      kind: null,
      hydrated: false,
      signIn: (kind) => set({ kind }),
      signOut: () => set({ kind: null }),
      setHydrated: () => set({ hydrated: true }),
    }),
    {
      name: "huangjao.session.v1",
      // Only `kind` is worth persisting — `hydrated` describes this page view.
      partialize: (state) => ({ kind: state.kind }),
      // Lets guards tell "signed out" apart from "storage not read yet", so
      // they don't flash a redirect on first paint.
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    },
  ),
);
