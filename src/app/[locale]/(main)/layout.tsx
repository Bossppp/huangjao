import type { ReactNode } from "react";
import { CommonHeader } from "@/components/shared/common-header";

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-bg1 flex h-svh flex-col sm:items-center sm:justify-center sm:p-6">
      <div className="sm:border-border1/50 flex min-h-0 w-full flex-1 flex-col overflow-hidden shadow-sm sm:max-h-168 sm:max-w-sm sm:rounded-3xl sm:border sm:shadow-lg">
        <CommonHeader />
        <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
