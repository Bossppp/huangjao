import { CheckCircle2 } from "lucide-react";

const BASE_OPT =
  "flex items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all active:scale-[0.98]";

function optionState(selected: boolean) {
  return selected
    ? "border-btn1 bg-btn1/10 font-medium text-font-cl1"
    : "bg-gray-100 text-font-cl1";
}

type Props = {
  id: string;
  label: string;
  selected: boolean;
  selectedIds: string[];
  questionId: string;
  onAnswer: (questionId: string, optionIds: string[]) => void;
};

/**
 * Options whose id ends in `_none` act as an exclusive "none of the above" —
 * selecting it clears the rest, and vice versa.
 */
export function CheckboxOption({ id, label, selected, selectedIds, questionId, onAnswer }: Props) {
  function toggle() {
    if (id.endsWith("_none")) {
      onAnswer(questionId, selected ? [] : [id]);
      return;
    }
    const without = selectedIds.filter((sid) => !sid.endsWith("_none") && sid !== id);
    onAnswer(questionId, selected ? without : [...without, id]);
  }

  return (
    <button type="button" onClick={toggle} className={`${BASE_OPT} ${optionState(selected)}`}>
      <span
        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border-2 transition-colors ${
          selected ? "border-btn1 bg-btn1" : "border-border1/40"
        }`}
      >
        {selected && <CheckCircle2 className="size-3.5 text-white" strokeWidth={3} />}
      </span>
      <span className="leading-snug">{label}</span>
    </button>
  );
}
