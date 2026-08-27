"use client";

import { Activity, BookOpen, Brain, LayoutGrid, Soup, type LucideIcon } from "lucide-react";

export type TipTab = "overview" | "understanding" | "nutrition" | "exercise" | "stress";

// Single source of truth for the tab order + icons. The page reuses
// CATEGORY_TABS (everything except "overview") for its category list.
const TABS: { key: TipTab; Icon: LucideIcon }[] = [
  { key: "overview", Icon: LayoutGrid },
  { key: "understanding", Icon: BookOpen },
  { key: "nutrition", Icon: Soup },
  { key: "exercise", Icon: Activity },
  { key: "stress", Icon: Brain },
];

type Props = {
  value: TipTab;
  onChange: (tab: TipTab) => void;
  // aria-labels keyed by tab — tabs are icon-only, so this is for screen readers.
  labels: Record<TipTab, string>;
};

export function SlideTip({ value, onChange, labels }: Props) {
  return (
    <div className="bg-bg2 flex items-center gap-2 rounded-2xl p-2">
      {TABS.map(({ key, Icon }) => {
        const active = value === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            aria-pressed={active}
            aria-label={labels[key]}
            className={`flex flex-1 items-center justify-center rounded-xl py-2.5 transition-colors ${
              active ? "bg-btn1 text-btn1-fg" : "bg-bg4/40 text-btn1/40 hover:text-btn1/70"
            }`}
          >
            <Icon className="size-5" />
          </button>
        );
      })}
    </div>
  );
}
