import type { ReactNode } from "react";
import { DoctorBottomNav } from "@/components/shared/doctor-bottom-nav";
import { DoctorTopNavbar } from "@/components/shared/doctor-top-navbar";
import { DoctorGuard } from "@/components/shared/route-guard";

export default function DoctorLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-bg1 flex h-svh flex-col">
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col overflow-hidden shadow-sm">
        <DoctorTopNavbar />
        {/* min-h-0 lets this pane scroll internally instead of growing the page
            and pushing the bottom nav off-screen (mobile-app shell). */}
        <main className="min-h-0 flex-1 overflow-y-auto">
          <DoctorGuard>{children}</DoctorGuard>
        </main>
        <DoctorBottomNav />
      </div>
    </div>
  );
}
