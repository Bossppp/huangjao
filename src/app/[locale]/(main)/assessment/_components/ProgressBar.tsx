type Props = {
  current: number;
  total: number;
};

export function ProgressBar({ current, total }: Props) {
  return (
    <div className="bg-bg4 relative h-2.5 overflow-hidden rounded-full">
      <div
        className="bg-btn1 h-full rounded-full transition-all duration-500 ease-out"
        style={{ width: `${(current / total) * 100}%` }}
      />
      {Array.from({ length: total - 1 }).map((_, i) => (
        <div
          key={`notch-after-${i + 1}`}
          className="bg-bg3 absolute top-0 h-full w-0.5"
          style={{ left: `${((i + 1) / total) * 100}%` }}
        />
      ))}
    </div>
  );
}
