"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { useRouter } from "@/i18n/navigation";
import { useMe } from "@/lib/api/hooks/auth";
import { useDoctorMe } from "@/lib/api/hooks/doctor";
import { useSession } from "@/lib/api/session";

/**
 * Route guards for the two app shells.
 *
 * These rules used to run on the server against the database. With no server,
 * they run here instead — the redirects are unchanged, only the enforcement
 * point moved. This decides which screen to show; it is NOT a security
 * boundary. The backend enforces access on its own endpoints.
 *
 * They live apart from the layouts so the layouts can stay server components
 * and keep rendering the server-side chrome (`CommonHeader`) around them.
 */

/** Held in place of the page while the session resolves, so nothing jumps. */
function Skeleton({ rows }: { rows: number }) {
  return (
    <div className="flex flex-col gap-4 px-5 pt-6" aria-hidden>
      <div className="bg-bg3 h-9 w-48 animate-pulse rounded" />
      <div className="grid grid-cols-3 gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="bg-bg3 h-24 animate-pulse rounded-xl" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="bg-bg3 h-20 animate-pulse rounded-xl" />
      ))}
    </div>
  );
}

export function PatientGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { kind, hydrated } = useSession();
  // Doctors have no User record, so don't even ask for one.
  const { data: user, isError } = useMe({ staleTime: 60_000, enabled: kind === "user" });

  useEffect(() => {
    if (!hydrated) return;
    if (kind === null || isError) {
      router.replace("/login");
      return;
    }
    if (kind === "doctor") {
      router.replace("/doctor/dashboard");
      return;
    }
    if (!user) return;
    if (!user.onboardedAt) {
      router.replace(user.role === "patient" ? "/onboarding/hospital-number" : "/onboarding/role");
    }
  }, [hydrated, kind, isError, user, router]);

  const ready = hydrated && kind === "user" && !!user?.onboardedAt;
  return ready ? <>{children}</> : <Skeleton rows={2} />;
}

export function DoctorGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { kind, hydrated } = useSession();
  const { data: doctor, isError } = useDoctorMe({ staleTime: 60_000 });

  useEffect(() => {
    if (!hydrated) return;
    if (kind === null) {
      router.replace("/login");
      return;
    }
    if (kind === "user") {
      router.replace("/");
      return;
    }
    if (isError) router.replace("/login");
  }, [hydrated, kind, isError, router]);

  const ready = hydrated && kind === "doctor" && !!doctor;
  return ready ? <>{children}</> : <Skeleton rows={1} />;
}
