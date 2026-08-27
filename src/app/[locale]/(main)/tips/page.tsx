"use client";

import { useState } from "react";
import {
  Activity,
  ArrowLeft,
  BookOpen,
  Brain,
  ChevronRight,
  Soup,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { SlideTip, type TipTab } from "./_components/SlideTip";

type CategoryKey = "understanding" | "nutrition" | "exercise" | "stress";

// A body is a list of sections; a section may lead with a tone-coloured heading
// ("ควรรับประทาน"/"What to eat" green, "ควรหลีกเลี่ยง"/"What to avoid" red).
type Section = { heading?: string; tone?: "good" | "avoid"; text: string };

const TONE_COLOR: Record<NonNullable<Section["tone"]> | "plain", string> = {
  good: "text-emerald-600",
  avoid: "text-red-600",
  plain: "text-blue-950",
};

// Per-category icon + accent. Mirrors the SlideTip icon choices; the accent
// drives the card's left border, icon chip, and detail title color.
const CATEGORIES: {
  key: CategoryKey;
  Icon: LucideIcon;
  border: string;
  chip: string;
  title: string;
}[] = [
  {
    key: "understanding",
    Icon: BookOpen,
    border: "border-l-btn1",
    chip: "bg-bg2 text-btn1",
    title: "text-btn1",
  },
  {
    key: "nutrition",
    Icon: Soup,
    border: "border-l-emerald-400",
    chip: "bg-emerald-50 text-emerald-600",
    title: "text-emerald-600",
  },
  {
    key: "exercise",
    Icon: Activity,
    border: "border-l-orange-400",
    chip: "bg-orange-50 text-orange-600",
    title: "text-orange-600",
  },
  {
    key: "stress",
    Icon: Brain,
    border: "border-l-purple-400",
    chip: "bg-purple-50 text-purple-600",
    title: "text-purple-600",
  },
];

export default function TipsPage() {
  const t = useTranslations("tips");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const [tab, setTab] = useState<TipTab>("overview");

  const labels: Record<TipTab, string> = {
    overview: t("title"),
    understanding: t("categories.understanding.title"),
    nutrition: t("categories.nutrition.title"),
    exercise: t("categories.exercise.title"),
    stress: t("categories.stress.title"),
  };

  const active = CATEGORIES.find((c) => c.key === tab);

  return (
    <div className="flex flex-col gap-4 px-4 pt-4 pb-6">
      <header className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => router.push("/")}
          aria-label={tCommon("back")}
          className="text-font-cl1 active:bg-bg4 flex size-8 shrink-0 items-center justify-center rounded-full transition-colors"
        >
          <ArrowLeft className="size-5" />
        </button>
        <h1 className="text-font-cl1 flex-1 text-center text-lg font-bold">{t("title")}</h1>
        <span className="size-8 shrink-0" />
      </header>

      <SlideTip value={tab} onChange={setTab} labels={labels} />

      {tab === "overview" || !active ? (
        <div className="flex flex-col gap-3">
          {CATEGORIES.map(({ key, Icon, border, chip }) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`bg-bg4 border-border1/15 flex items-center gap-3 rounded-xl border border-l-4 ${border} p-3 text-left shadow-sm transition-transform active:scale-[0.99]`}
            >
              <span
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${chip}`}
              >
                <Icon className="size-5" />
              </span>
              <div className="flex flex-1 flex-col">
                <span className="text-font-cl1 text-sm font-bold">
                  {t(`categories.${key}.title`)}
                </span>
                <span className="text-font-cl2 text-[11px] leading-tight">
                  {t(`categories.${key}.subtitle`)}
                </span>
              </div>
              <ChevronRight className="text-font-cl2 size-4 shrink-0" />
            </button>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <h2 className={`text-base font-bold ${active.title}`}>{t(`categories.${tab}.title`)}</h2>
          <section className="bg-bg4 flex flex-col gap-4 rounded-2xl p-4 shadow-sm">
            {(t.raw(`categories.${tab}.body`) as Section[]).map((section, i) => (
              <div key={i} className="flex flex-col gap-1">
                {section.heading && (
                  <p className={`text-sm font-bold ${TONE_COLOR[section.tone ?? "plain"]}`}>
                    {section.heading}
                  </p>
                )}
                <p className="text-sm leading-relaxed font-medium whitespace-pre-line text-blue-950">
                  {section.text}
                </p>
              </div>
            ))}
          </section>
        </div>
      )}
    </div>
  );
}
