"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Bell, LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { useLogout } from "@/lib/api/hooks/auth";
import { useSession } from "@/lib/api/session";
import { unimplemetned } from "@/components/shared/bottom-nav";

/**
 * Slim top bar shown across the doctor portal (app chrome). Holds the
 * notification bell (DOC-01 feed, not yet wired) and logout. The page
 * greeting lives on the light surface below this.
 */
export function DoctorTopNavbar() {
  const t = useTranslations("doctor");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const queryClient = useQueryClient();
  const signOut = useSession((s) => s.signOut);

  const logout = useLogout({
    onSuccess: () => {
      // Wipe all client cache on logout. The session cookie is already gone,
      // so we must NOT refetch (would 401, retry, and stall the redirect).
      // clear() also drops the previous user's data outright, so a different
      // account logging in next can't flash stale data.
      queryClient.clear();
      signOut();
      router.replace("/login");
      router.refresh();
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <header className="bg-bg2 flex items-center justify-end px-5 py-3">
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={unimplemetned(tCommon("featureUnavailable"))}
          aria-label={t("notifications")}
          className="text-font-cl1 flex size-9 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
        >
          <Bell className="size-5" />
        </button>
        <button
          type="button"
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
          aria-label={t("logout")}
          className="text-font-cl1 flex size-9 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 disabled:opacity-60"
        >
          <LogOut className="size-5" />
        </button>
      </div>
    </header>
  );
}
