import { Check, Stethoscope, UserRound, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { ROLES, type Role } from "@/lib/validation/screener";

// Stand-ins until the cartoons arrive: public/roles/health-worker.png,
// self.png and family.png, square, shown at about 100px.
const ICONS: Record<Role, typeof Users> = {
  worker: Stethoscope,
  self: UserRound,
  family: Users,
};

type Props = {
  selected: Role | null;
  onChange: (role: Role) => void;
};

/** Who is holding the phone. Decides whether the screener's own details are asked next. */
export function RoleView({ selected, onChange }: Props) {
  const t = useTranslations("assessment.role");

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-font-cl1 text-sm leading-relaxed font-semibold">{t("title")}</h1>
        <p className="text-font-cl2 text-xs">{t("subtitle")}</p>
      </div>

      <div role="group" aria-label={t("title")} className="grid grid-cols-3 gap-2">
        {ROLES.map((role) => {
          const Icon = ICONS[role];
          const isSelected = selected === role;
          return (
            <button
              key={role}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onChange(role)}
              className={`relative flex flex-col items-center gap-2 rounded-xl border-2 px-1.5 pt-2 pb-3 transition-all active:scale-[0.98] ${
                isSelected ? "border-btn1 bg-btn1/10" : "bg-bg4 border-gray-200"
              }`}
            >
              <span className="bg-bg2 flex aspect-square w-full items-center justify-center rounded-lg">
                <Icon className="text-btn1 size-10" strokeWidth={1.5} />
              </span>
              <span className="text-font-cl1 min-h-9 text-center text-xs leading-snug font-semibold">
                {t(`options.${role}`)}
              </span>
              {isSelected && (
                <span className="bg-btn1 absolute top-1 right-1 flex size-5 items-center justify-center rounded-full">
                  <Check className="size-3.5 text-white" strokeWidth={3} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* The live region stays mounted so the first pick is announced too. */}
      <div aria-live="polite">
        {selected && (
          <p className="bg-bg2 text-font-cl1 rounded-xl px-4 py-3.5 text-xs leading-relaxed">
            {t(`hint.${selected}`)}
          </p>
        )}
      </div>
    </>
  );
}
