import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";

type LinkItemProps = {
  icon: ReactNode;
  label: string;
  sub?: string;
  onClick: () => void;
  badge?: ReactNode;
  hideChevron?: boolean;
};

export function LinkItem({ icon, label, sub, onClick, badge, hideChevron }: LinkItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="bg-bg3 flex w-full items-center gap-3 rounded-xl px-4 py-3.5 transition-opacity active:opacity-70"
    >
      {icon}
      <span className="flex flex-1 flex-col items-start text-left">
        <span className="text-font-cl1 text-sm font-semibold">{label}</span>
        {sub && <span className="text-font-cl2 text-xs font-medium">{sub}</span>}
      </span>
      {badge}
      {!hideChevron && <ChevronRight className="text-font-cl2 size-4 shrink-0" />}
    </button>
  );
}
