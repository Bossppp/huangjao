"use client";

import { CalendarDays, ClipboardList, Home, MessageSquare, User as UserIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { unimplemetned } from "@/components/shared/bottom-nav";
import { usePathname, useRouter } from "@/i18n/navigation";

type NavItem = {
  href: string;
  labelKey: "dashboard" | "patients" | "appointments" | "chat" | "profile";
  icon: React.ComponentType<{ className?: string }>;
  ready: boolean;
};

// Dashboard + patient list are wired; the rest land in later DOC stories.
const NAV_ITEMS: NavItem[] = [
  { href: "/doctor/dashboard", labelKey: "dashboard", icon: Home, ready: true },
  { href: "/doctor/patients", labelKey: "patients", icon: ClipboardList, ready: true },
  { href: "/doctor/appointments", labelKey: "appointments", icon: CalendarDays, ready: false },
  { href: "/doctor/chat", labelKey: "chat", icon: MessageSquare, ready: false },
  { href: "/doctor/profile", labelKey: "profile", icon: UserIcon, ready: false },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DoctorBottomNav() {
  const t = useTranslations("doctor.nav");
  const tCommon = useTranslations("common");
  const pathname = usePathname();
  const router = useRouter();

  return (
    <nav aria-label="Primary" className="bg-bg2 sticky bottom-0 z-10">
      <ul className="mx-auto flex max-w-sm items-stretch justify-around px-2 py-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.ready && isActive(pathname, item.href);
          return (
            <li key={item.href} className="flex-1">
              <button
                type="button"
                onClick={
                  item.ready
                    ? () => router.push(item.href)
                    : unimplemetned(tCommon("featureUnavailable"))
                }
                aria-current={active ? "page" : undefined}
                className={`flex w-full flex-col items-center gap-1 rounded-lg py-1.5 text-[11px] transition-colors ${
                  active ? "text-font-cl1 font-semibold" : "text-font-cl2 hover:text-font-cl1"
                }`}
              >
                <Icon className="size-5" />
                <span>{t(item.labelKey)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
