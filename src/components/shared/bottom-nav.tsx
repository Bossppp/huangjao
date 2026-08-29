"use client";

import { Activity, Bot, Home, Lightbulb, User as UserIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link, usePathname } from "@/i18n/navigation";

// will delete after the features are implemented
export function unimplemetned(message: string) {
  return () => toast.info(message);
}

type NavLabelKey = "home" | "tips" | "chatbot" | "tracking" | "profile";

type NavItem = {
  labelKey: NavLabelKey;
  icon: React.ComponentType<{ className?: string }>;
} & ({ href: "/" | "/profile" | "/tips" } | { stub: true });

// /chat, /tracking land in later milestones. Toast for now.
const NAV_ITEMS: NavItem[] = [
  { href: "/", labelKey: "home", icon: Home },
  { href: "/tips", labelKey: "tips", icon: Lightbulb },
  { stub: true, labelKey: "chatbot", icon: Bot },
  { stub: true, labelKey: "tracking", icon: Activity },
  { href: "/profile", labelKey: "profile", icon: UserIcon },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function BottomNav() {
  const t = useTranslations("nav");
  const tLogin = useTranslations("auth.login");
  const pathname = usePathname();

  return (
    <nav aria-label="Primary" className="bg-bg2 sticky bottom-0 z-10">
      <ul className="mx-auto flex items-stretch justify-around px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:max-w-sm">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const className =
            "flex flex-col items-center gap-1 rounded-lg py-1.5 text-[11px] transition-colors";

          if ("stub" in item) {
            return (
              <li key={item.labelKey} className="flex-1">
                <button
                  type="button"
                  onClick={unimplemetned(tLogin("comingSoon"))}
                  className={`${className} text-font-cl2 hover:text-font-cl1 w-full`}
                >
                  <Icon className="size-5" />
                  <span>{t(item.labelKey)}</span>
                </button>
              </li>
            );
          }

          const active = isActive(pathname, item.href);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`${className} ${
                  active ? "text-font-cl1 font-semibold" : "text-font-cl2 hover:text-font-cl1"
                }`}
              >
                <Icon className="size-5" />
                <span>{t(item.labelKey)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
