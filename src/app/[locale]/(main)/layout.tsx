import type { ReactNode } from "react";
import { BottomNav } from "@/components/shared/bottom-nav";
import { CommonHeader } from "@/components/shared/common-header";
import { PatientGuard } from "@/components/shared/route-guard";

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-bg1 flex min-h-svh flex-col">
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col overflow-hidden shadow-sm">
        <CommonHeader />
        <main className="flex-1 overflow-y-auto">
          <PatientGuard>{children}</PatientGuard>
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
