import { useTranslations } from "next-intl";
import { RISK_GROUP_IDS, type RiskGroupId } from "@/lib/assessment/risk-groups";
import { RadioOption } from "./RadioOption";

type Props = {
  selected: RiskGroupId | null;
  onSelect: (id: RiskGroupId) => void;
};

/** One single-choice card, styled exactly like a symptom question. */
export function RiskGroupView({ selected, onSelect }: Props) {
  const t = useTranslations("assessment.riskGroups");

  return (
    <div className="bg-bg3 flex flex-col gap-3 rounded-2xl p-4 shadow-sm">
      <p className="text-font-cl1 text-sm leading-relaxed font-semibold">{t("question")}</p>
      <div className="flex flex-col gap-2">
        {RISK_GROUP_IDS.map((id) => (
          <RadioOption
            key={id}
            id={id}
            label={t(`options.${id}`)}
            selected={selected === id}
            questionId="riskGroup"
            onAnswer={() => onSelect(id)}
          />
        ))}
      </div>
    </div>
  );
}
