import type { ReactNode } from "react";

type OverviewTileProps = {
  icon: ReactNode;
  iconBg: string;
  title: string;
  subtitle: string;
};

export function OverviewTile({ icon, iconBg, title, subtitle }: OverviewTileProps) {
  return (
    <div className="bg-bg3 flex flex-col items-center gap-2 rounded-xl p-3 text-center shadow-xl">
      <span className={`flex size-11 items-center justify-center rounded-full ${iconBg}`}>
        {icon}
      </span>
      <span className="text-font-cl1 text-xs font-semibold">{title}</span>
      <span className="text-font-cl2 text-[11px] leading-tight">{subtitle}</span>
    </div>
  );
}
