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
 * The phone frame starts at `sm` (640px), not `md`. That threshold matters: an
 * iPad mini in portrait is 744px, which is BELOW `md` (768px), so a md-based
 * rule would stretch the phone UI across the whole tablet. `sm` catches both
 * tablets while leaving every phone — up to a 440px iPhone Pro Max — full-width.
 *
 * The frame grows to fill the height but stops at a max, so it never overflows
 * a short viewport (a phone held in landscape is only ~390px tall) and never
 * stretches absurdly tall on a big monitor. Both the width and height caps step
 * up at `md`, where the screen is a tablet or larger and a phone-sized card
 * would be swimming in empty space.
 */
export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-bg1 flex h-svh flex-col sm:items-center sm:justify-center sm:p-6">
      <div className="sm:border-border1/50 flex min-h-0 w-full flex-1 flex-col overflow-hidden shadow-sm sm:max-h-168 sm:max-w-md sm:rounded-3xl sm:border sm:shadow-lg md:max-h-200 md:max-w-xl">
        <CommonHeader />
        <main className="min-h-0 flex-1 overflow-y-auto">
          <PatientGuard>{children}</PatientGuard>
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
