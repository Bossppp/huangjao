import { useTranslations } from "next-intl";
import { NO_RISK_GROUP, RISK_GROUP_IDS, type RiskGroupId } from "@/lib/assessment/risk-groups";
import { CheckboxOption } from "./CheckboxOption";

type Props = {
  selected: RiskGroupId[];
  onChange: (ids: RiskGroupId[]) => void;
};

const GROUPS = RISK_GROUP_IDS.filter((id) => id !== NO_RISK_GROUP);

/**
 * Multi-select, styled like a symptom question. "None of these" sits apart
 * below a divider, and the two sides lock each other out: with any group
 * ticked "none" is disabled, and with "none" ticked every group is. Locking
 * rather than silently unticking means a tap never undoes an earlier one.
 */
export function RiskGroupView({ selected, onChange }: Props) {
  const t = useTranslations("assessment.riskGroups");
  const noneSelected = selected.includes(NO_RISK_GROUP);
  const anyGroupSelected = selected.some((id) => id !== NO_RISK_GROUP);

  const toggle = (id: RiskGroupId) =>
    onChange(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);

  return (
    <div className="bg-bg3 flex flex-col gap-3 rounded-2xl p-4 shadow-sm">
      <div className="flex flex-col gap-0.5">
        <p className="text-font-cl1 text-sm leading-relaxed font-semibold">{t("question")}</p>
        <p className="text-font-cl2 text-xs">{t("hint")}</p>
      </div>
      <div role="group" aria-label={t("question")} className="flex flex-col gap-2">
        {GROUPS.map((id) => (
          <CheckboxOption
            key={id}
            id={id}
            label={t(`options.${id}`)}
            selected={selected.includes(id)}
            selectedIds={selected}
            questionId="riskGroups"
            onAnswer={() => toggle(id)}
            disabled={noneSelected}
          />
        ))}

        <div className="my-1 flex items-center gap-2.5" aria-hidden="true">
          <span className="h-px flex-1 bg-gray-300" />
          <span className="text-font-cl2 text-xs">{t("or")}</span>
          <span className="h-px flex-1 bg-gray-300" />
        </div>

        <CheckboxOption
          id={NO_RISK_GROUP}
          label={t(`options.${NO_RISK_GROUP}`)}
          selected={noneSelected}
          selectedIds={selected}
          questionId="riskGroups"
          onAnswer={() => toggle(NO_RISK_GROUP)}
          disabled={anyGroupSelected}
        />
      </div>
    </div>
  );
}
