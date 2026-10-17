"use client";

import { ChevronDown, Clock, Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Label } from "@/components/shadcn/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/shadcn/popover";
import type { Area } from "@/lib/address";

type Props = {
  id: string;
  label: string;
  placeholder: string;
  /** Shown instead of the placeholder while the level above is unpicked. */
  lockedPlaceholder: string;
  /** The heading over the full list, e.g. "อำเภอทั้งหมดใน จ.ภูแก้ว". */
  allLabel: string;
  options: Area[];
  /** Most recent first. Ids not in `options` are ignored. */
  recentIds: number[];
  value: number | undefined;
  onChange: (id: number) => void;
  disabled?: boolean;
  error?: string;
};

/**
 * One searchable dropdown in the province → district → sub-district chain.
 *
 * Hand-built on the popover rather than a command palette: no list here is
 * longer than 77 rows (the provinces), so substring filtering is instant and a
 * full combobox library would be weight without benefit.
 */
export function AreaSelect({
  id,
  label,
  placeholder,
  lockedPlaceholder,
  allLabel,
  options,
  recentIds,
  value,
  onChange,
  disabled,
  error,
}: Props) {
  const t = useTranslations("assessment.respondent.area");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  // Thai names on th and Isan; English only on /en. Stored values are ids.
  const nameOf = (area: Area) => (locale === "en" ? area.en : area.th);
  const selected = options.find((o) => o.id === value);

  const q = query.trim().toLowerCase();
  const matches = (area: Area) => !q || area.th.includes(q) || area.en.toLowerCase().includes(q);
  const recent = recentIds
    .map((rid) => options.find((o) => o.id === rid))
    .filter((o): o is Area => o !== undefined && matches(o));
  const recentSet = new Set(recent.map((o) => o.id));
  const rest = options.filter((o) => !recentSet.has(o.id) && matches(o));
  // The data comes sorted in Thai order; English readers expect A–Z.
  if (locale === "en") rest.sort((a, b) => a.en.localeCompare(b.en, "en"));

  function pick(area: Area) {
    onChange(area.id);
    setOpen(false);
  }

  return (
    <div className={`space-y-1.5 ${disabled ? "opacity-45" : ""}`}>
      <Label htmlFor={id} className="text-font-cl1 text-xs font-medium">
        {label}
        <span className="text-red-600" aria-hidden="true">
          {" *"}
        </span>
      </Label>
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery("");
        }}
      >
        <PopoverTrigger asChild>
          <button
            id={id}
            type="button"
            disabled={disabled}
            aria-haspopup="listbox"
            className="border-border1 bg-bg4 text-font-cl1 data-[state=open]:border-btn1 data-[state=open]:ring-btn1/20 flex w-full items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-sm disabled:cursor-not-allowed data-[state=open]:ring-3"
          >
            <span className={`flex-1 truncate ${selected ? "" : "text-font-cl2"}`}>
              {selected ? nameOf(selected) : disabled ? lockedPlaceholder : placeholder}
            </span>
            <ChevronDown className="text-font-cl2 size-4 shrink-0" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-(--radix-popover-trigger-width) gap-0 overflow-hidden rounded-xl p-0"
        >
          <div className="p-2.5 pb-1.5">
            <div className="flex items-center gap-2 rounded-lg bg-gray-100 px-3 py-2.5">
              <Search className="text-font-cl2 size-4 shrink-0" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("search")}
                aria-label={t("search")}
                className="text-font-cl1 placeholder:text-font-cl2 min-w-0 flex-1 bg-transparent text-sm outline-none"
              />
            </div>
          </div>

          <div role="listbox" aria-label={label} className="max-h-72 overflow-y-auto pb-1.5">
            {recent.length > 0 && (
              <>
                <p className="text-font-cl2 px-3.5 pt-1.5 pb-1 text-xs font-semibold">
                  {t("recent")}
                </p>
                {recent.map((area) => (
                  <button
                    key={area.id}
                    type="button"
                    role="option"
                    aria-selected={area.id === value}
                    onClick={() => pick(area)}
                    className="text-font-cl1 aria-selected:bg-btn1/10 flex w-full items-center gap-2.5 px-3.5 py-3 text-left text-sm hover:bg-gray-50"
                  >
                    <Clock className="text-font-cl2 size-4 shrink-0" />
                    {nameOf(area)}
                  </button>
                ))}
                {rest.length > 0 && <div className="mx-3.5 my-1 h-px bg-gray-200" />}
              </>
            )}

            {rest.length > 0 && (
              <p className="text-font-cl2 px-3.5 pt-1.5 pb-1 text-xs font-semibold">{allLabel}</p>
            )}
            {rest.map((area) => (
              <button
                key={area.id}
                type="button"
                role="option"
                aria-selected={area.id === value}
                onClick={() => pick(area)}
                className="text-font-cl1 aria-selected:bg-btn1/10 flex w-full py-3 pr-3.5 pl-10 text-left text-sm hover:bg-gray-50"
              >
                {nameOf(area)}
              </button>
            ))}

            {recent.length === 0 && rest.length === 0 && (
              <p className="text-font-cl2 px-3.5 py-4 text-center text-sm">{t("noMatch")}</p>
            )}
          </div>
        </PopoverContent>
      </Popover>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
