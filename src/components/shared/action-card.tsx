import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";

type ActionCardProps = {
  icon: ReactNode;
  title: string;
  subtitle: string | null;
  footer?: ReactNode;
  onClick: () => void;
};

export function ActionCard({ icon, title, subtitle, footer, onClick }: ActionCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="bg-bg3 hover:bg-bg4 block rounded-xl p-4 text-left shadow-xl transition-colors"
    >
      <div className="flex items-start gap-3">
        <span className="bg-bg3 text-font-cl1 mt-0.5 flex size-9 items-center justify-center rounded-lg">
          {icon}
        </span>
        <div className="flex-1">
          <p className="text-accent1 text-sm font-semibold">{title}</p>
          {subtitle && <p className="text-font-cl2 mt-0.5 text-xs">{subtitle}</p>}
        </div>
        <ChevronRight className="text-font-cl2 size-4" />
      </div>
      {footer}
    </button>
  );
}
