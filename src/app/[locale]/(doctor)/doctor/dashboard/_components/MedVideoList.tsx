"use client";

import { Play } from "lucide-react";
import { useTranslations } from "next-intl";

type Props = {
  onItemClick: () => void;
  onSeeAll: () => void;
};

// Placeholder list — no medication-video backend yet.
const VIDEO_COUNT = 8;
const VIDEOS = Array.from({ length: VIDEO_COUNT }, (_, i) => i);

export default function MedVideoList({ onItemClick, onSeeAll }: Props) {
  const t = useTranslations("doctor");

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-font-cl1 text-sm font-semibold">
          {t("videos.title", { count: VIDEO_COUNT })}
        </h2>
        <button type="button" onClick={onSeeAll} className="text-accent1 text-sm font-medium">
          {t("videos.seeAll")}
        </button>
      </div>

      <div className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-1 lg:-mx-8 lg:px-8">
        {VIDEOS.map((i) => (
          <button key={i} type="button" onClick={onItemClick} className="w-20 shrink-0 space-y-1.5">
            <span className="bg-bg3 text-font-cl2 flex aspect-square w-20 items-center justify-center rounded-xl lg:w-28">
              <Play className="size-6" />
            </span>
            <span className="text-font-cl2 block truncate text-center text-[11px]">
              {t("videos.patientName")}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
