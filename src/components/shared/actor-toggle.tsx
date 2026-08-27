"use client";

import { Stethoscope, User } from "lucide-react";
import { useTranslations } from "next-intl";

export type Actor = "user" | "doctor";

type Props = {
  value: Actor;
  onChange: (actor: Actor) => void;
};

const OPTIONS: { actor: Actor; labelKey: "actorUser" | "actorDoctor"; icon: React.ReactNode }[] = [
  { actor: "user", labelKey: "actorUser", icon: <User className="size-3.5" /> },
  { actor: "doctor", labelKey: "actorDoctor", icon: <Stethoscope className="size-3.5" /> },
];

/**
 * Compact segmented control for the top-right of the sign-in screen. Toggles
 * which credential store login authenticates against (User vs Doctor).
 */
export function ActorToggle({ value, onChange }: Props) {
  const t = useTranslations("auth.login");

  return (
    <div className="border-border1 bg-bg4 inline-flex items-center gap-0.5 rounded-full border p-0.5">
      {OPTIONS.map(({ actor, labelKey, icon }) => {
        const active = value === actor;
        return (
          <button
            key={actor}
            type="button"
            onClick={() => onChange(actor)}
            aria-pressed={active}
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
              active ? "bg-btn1 text-btn1-fg" : "text-font-cl2 hover:text-font-cl1"
            }`}
          >
            {icon}
            <span>{t(labelKey)}</span>
          </button>
        );
      })}
    </div>
  );
}
