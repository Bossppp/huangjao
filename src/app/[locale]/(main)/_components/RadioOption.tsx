const BASE_OPT =
  "flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all active:scale-[0.98]";

function optionState(selected: boolean) {
  return selected
    ? "border-btn1 bg-btn1/10 font-medium text-font-cl1"
    : "bg-gray-100 text-font-cl1";
}

type Props = {
  id: string;
  label: string;
  selected: boolean;
  questionId: string;
  onAnswer: (questionId: string, optionIds: string[]) => void;
};

export function RadioOption({ id, label, selected, questionId, onAnswer }: Props) {
  return (
    <button
      type="button"
      onClick={() => onAnswer(questionId, [id])}
      className={`${BASE_OPT} ${optionState(selected)}`}
    >
      <span
        className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
          selected ? "border-btn1 bg-btn1" : "border-border1/40"
        }`}
      >
        {selected && <span className="size-2 rounded-full bg-white" />}
      </span>
      <span>{label}</span>
    </button>
  );
}
