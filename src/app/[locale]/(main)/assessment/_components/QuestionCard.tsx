import { useTranslations } from "next-intl";
import type { ClientQuestion } from "@/lib/assessment/config";
import { CheckboxOption } from "./CheckboxOption";
import { RadioOption } from "./RadioOption";

type Props = {
  question: ClientQuestion;
  selectedIds: string[];
  onAnswer: (questionId: string, optionIds: string[]) => void;
};

export function QuestionCard({ question, selectedIds, onAnswer }: Props) {
  const t = useTranslations("assessment.questions");

  return (
    <div className="bg-bg3 flex flex-col gap-3 rounded-2xl p-4 shadow-sm">
      <p className="text-font-cl1 text-sm leading-relaxed font-semibold">
        {t(`${question.id}.text`)}
      </p>
      <div className="flex flex-col gap-2">
        {question.options.map((opt) => {
          const selected = selectedIds.includes(opt.id);
          const label = t(`${question.id}.options.${opt.id}`);
          return question.type === "radio" ? (
            <RadioOption
              key={opt.id}
              id={opt.id}
              label={label}
              selected={selected}
              questionId={question.id}
              onAnswer={onAnswer}
            />
          ) : (
            <CheckboxOption
              key={opt.id}
              id={opt.id}
              label={label}
              selected={selected}
              selectedIds={selectedIds}
              questionId={question.id}
              onAnswer={onAnswer}
            />
          );
        })}
      </div>
    </div>
  );
}
