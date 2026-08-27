"use client";

import { useQueryClient } from "@tanstack/react-query";
import { IdCard, LogOut, Mail, MapPin, Phone, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useLogout, useMe } from "@/lib/api/hooks/auth";
import { useSession } from "@/lib/api/session";

export default function ProfilePage() {
  const t = useTranslations("profile");
  const router = useRouter();
  const queryClient = useQueryClient();

  const signOut = useSession((s) => s.signOut);

  const { data: me } = useMe({ staleTime: 60_000 });

  const logout = useLogout({
    onSuccess: () => {
      // Wipe all client cache on logout. The session cookie is already gone,
      // so we must NOT refetch (auth.me would 401, retry, and stall the
      // redirect — and a different account logging in next could flash stale
      // data). Same pattern as the doctor top navbar.
      queryClient.clear();
      signOut();
      router.replace("/login");
      router.refresh();
    },
    onError: (error) => toast.error(error.message),
  });

  const roleLabel = me ? t(`roleLabels.${me.role}`) : "...";

  return (
    <div className="flex flex-col gap-6 px-5 pt-6 pb-8">
      <header className="space-y-3 text-center">
        <h1 className="text-font-cl1 text-xl font-semibold">{t("title")}</h1>
        <hr className="border-border1" />
        <div className="flex flex-col items-center gap-2">
          <span className="bg-accent1 flex size-16 items-center justify-center rounded-full text-white">
            <UserIcon className="size-7" />
          </span>
          <p className="text-font-cl1 text-base font-semibold">{roleLabel}</p>
        </div>
      </header>

      <section className="space-y-2">
        <h2 className="text-font-cl1 text-sm font-semibold">{t("personalInfo")}</h2>
        <div className="flex flex-col gap-3">
          <InfoRow icon={<Mail className="size-5" />} label={t("email")} value={me?.email} />
          <InfoRow icon={<Phone className="size-5" />} label={t("phone")} value={me?.phone} />
          <InfoRow
            icon={<IdCard className="size-5" />}
            label={t("idCard")}
            value={me?.idCard ?? t("notProvided")}
          />
          <InfoRow
            icon={<MapPin className="size-5" />}
            label={t("address")}
            value={me?.address ?? t("notProvided")}
          />
        </div>
      </section>

      <button
        type="button"
        onClick={() => logout.mutate()}
        disabled={logout.isPending}
        className="border-border1 bg-bg4 hover:bg-bg3 flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold text-red-600 transition-colors disabled:opacity-60"
      >
        {t("logout")} <LogOut className="size-4" />
      </button>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value?: string }) {
  return (
    <div className="bg-bg3 flex items-center gap-3 rounded-xl px-4 py-3 shadow-xl">
      <span className="text-font-cl2">{icon}</span>
      <div className="flex flex-col">
        <span className="text-font-cl2 text-[11px]">{label}</span>
        <span className="text-font-cl1 text-sm">{value ?? "..."}</span>
      </div>
    </div>
  );
}
