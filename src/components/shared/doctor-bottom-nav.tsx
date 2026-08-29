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

/**
 * One nav, two shapes: a bottom bar on phones, a left rail from `lg` up.
 *
 * Same markup drives both — the list flips from a row to a column and the items
 * from stacked icon-over-label to icon-beside-label. Keeping it as one component
 * means the active-route logic and the "not built yet" toasts can't drift apart.
 */
export function DoctorBottomNav() {
  const t = useTranslations("doctor.nav");
  const tCommon = useTranslations("common");
  const pathname = usePathname();
  const router = useRouter();

  return (
    <nav
      aria-label="Primary"
      className="bg-bg2 lg:border-border1/40 sticky bottom-0 z-10 lg:static lg:order-1 lg:w-56 lg:shrink-0 lg:border-r"
    >
      <ul className="mx-auto flex items-stretch justify-around px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:max-w-sm lg:mx-0 lg:max-w-none lg:flex-col lg:justify-start lg:gap-1 lg:px-3 lg:py-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.ready && isActive(pathname, item.href);
          return (
            <li key={item.href} className="flex-1 lg:flex-none">
              <button
                type="button"
                onClick={
                  item.ready
                    ? () => router.push(item.href)
                    : unimplemetned(tCommon("featureUnavailable"))
                }
                aria-current={active ? "page" : undefined}
                className={`flex w-full flex-col items-center gap-1 rounded-lg py-1.5 text-[11px] transition-colors lg:flex-row lg:gap-3 lg:px-3 lg:py-2.5 lg:text-sm ${
                  active
                    ? "text-font-cl1 lg:bg-bg4 font-semibold"
                    : "text-font-cl2 hover:text-font-cl1 lg:hover:bg-bg4/60"
                }`}
              >
                <Icon className="size-5 lg:shrink-0" />
                <span>{t(item.labelKey)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
