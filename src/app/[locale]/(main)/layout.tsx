import type { ReactNode } from "react";
import { BottomNav } from "@/components/shared/bottom-nav";
import { CommonHeader } from "@/components/shared/common-header";
import { PatientGuard } from "@/components/shared/route-guard";

/**
 * The patient app shell.
 *
 * Height is pinned to the viewport (`h-svh`) rather than merely min-height, so
 * `main` scrolls inside the shell and the bottom nav stays put. With min-height
 * the shell grows past the viewport and the nav — stuck to the bottom of the
 * *shell*, not the screen — scrolls out of sight.
 *
 * The phone-width cap starts at `md`, where it becomes a deliberate centered
 * frame on a desktop. Below that the app fills the screen: `max-w-sm` is 384px,
 * narrower than any current phone (an iPhone 16 Pro Max is 440), so capping on
 * mobile would just leave dead gutters.
 */
export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-bg1 flex h-svh flex-col md:h-auto md:min-h-svh">
      <div className="md:border-border1/50 mx-auto flex min-h-0 w-full flex-1 flex-col overflow-hidden shadow-sm md:my-6 md:h-168 md:max-w-sm md:flex-none md:rounded-3xl md:border md:shadow-lg">
        <CommonHeader />
        <main className="min-h-0 flex-1 overflow-y-auto">
          <PatientGuard>{children}</PatientGuard>
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
