type Props = {
  icon: React.ReactNode;
  iconBg: string;
  value: number | string;
  label: string;
  onClick: () => void;
};

/**
 * Overview tile on the doctor dashboard. Cards share a row height (grid stretch)
 * and pin the icon+count row to the bottom, so the numbers line up across cards
 * regardless of how many lines each label wraps to.
 */
export default function StatCard({ icon, iconBg, value, label, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="border-border1/40 bg-bg4 flex h-full flex-col items-center justify-between gap-3 rounded-2xl border p-3 text-center transition-transform active:scale-[0.98]"
    >
      <span className="text-font-cl2 text-[11px] leading-tight font-medium">{label}</span>
      <div className="flex items-center gap-1.5">
        <span
          className={`flex size-9 shrink-0 items-center justify-center rounded-xl border ${iconBg}`}
        >
          {icon}
        </span>
        <span className="text-font-cl1 text-3xl font-bold">{value}</span>
      </div>
    </button>
  );
}
