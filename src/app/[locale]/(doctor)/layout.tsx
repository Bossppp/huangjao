import type { ReactNode } from "react";
import { DoctorBottomNav } from "@/components/shared/doctor-bottom-nav";
import { DoctorTopNavbar } from "@/components/shared/doctor-top-navbar";
import { DoctorGuard } from "@/components/shared/route-guard";

/**
 * The doctor portal is the one place that genuinely benefits from width — it is
 * dashboards and a patient table, not a phone flow. So unlike the patient shell,
 * this one grows: a phone column on mobile, a wide canvas on desktop where the
 * bottom bar turns into a side rail (see DoctorBottomNav).
 *
 * DOM order is main-then-nav so the mobile column stacks with the bar at the
 * bottom; `lg:order-*` flips the rail to the left on wide screens without
 * moving anything in the markup.
 */
export default function DoctorLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-bg1 flex h-svh flex-col">
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col overflow-hidden shadow-sm md:max-w-3xl lg:max-w-6xl">
        <DoctorTopNavbar />

        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          {/* min-h-0 lets this pane scroll internally instead of growing the page
              and pushing the bottom nav off-screen (mobile-app shell). */}
          <main className="min-h-0 flex-1 overflow-y-auto lg:order-2">
            <DoctorGuard>{children}</DoctorGuard>
          </main>
          <DoctorBottomNav />
        </div>
      </div>
    </div>
  );
}
